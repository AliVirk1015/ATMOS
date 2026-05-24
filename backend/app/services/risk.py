from datetime import datetime, timezone

from app.core.database import fetch_all, fetch_one, fetch_val, execute
from app.services.risk_heuristic import (
    compute_risk,
    normalize_login_frequency,
    normalize_avg_score,
    normalize_time_on_task,
    normalize_streak,
    normalize_progress_rate,
)


async def _get_student_signals(user_id: str, course_id: str) -> dict[str, float]:
    distinct_logins = await fetch_val(
        """
        SELECT COUNT(DISTINCT DATE(p."createdAt"))
        FROM progress p
        WHERE p."userId" = $1 AND p."createdAt" >= NOW() - INTERVAL '30 days'
        """,
        user_id,
    ) or 0

    avg_score = await fetch_val(
        """
        SELECT AVG(p.score)
        FROM progress p
        WHERE p."userId" = $1 AND p.score IS NOT NULL
        """,
        user_id,
    )

    avg_time = await fetch_val(
        """
        SELECT AVG(p."timeSpentSeconds")
        FROM progress p
        WHERE p."userId" = $1 AND p."timeSpentSeconds" > 0
        """,
        user_id,
    )

    streak_days = await fetch_val(
        'SELECT "streakDays" FROM user_profile WHERE "userId" = $1',
        user_id,
    ) or 0

    completed = await fetch_val(
        """
        SELECT COUNT(DISTINCT l.id)
        FROM progress p
        JOIN lesson l ON l.id = p."lessonId"
        JOIN module m ON m.id = l."moduleId"
        WHERE p."userId" = $1 AND m."courseId" = $2 AND p.status = 'COMPLETED'
        """,
        user_id, course_id,
    ) or 0

    total = await fetch_val(
        """
        SELECT COUNT(l.id)
        FROM lesson l
        JOIN module m ON m.id = l."moduleId"
        WHERE m."courseId" = $1
        """,
        course_id,
    ) or 0

    return {
        "login_frequency": normalize_login_frequency(distinct_logins),
        "avg_score": normalize_avg_score(avg_score),
        "time_on_task": normalize_time_on_task(avg_time),
        "streak": normalize_streak(streak_days),
        "progress_rate": normalize_progress_rate(completed, total),
    }


async def _compute_class_averages(course_id: str, exclude_user_id: str) -> dict[str, float]:
    rows = await fetch_all(
        """
        SELECT u.id
        FROM enrollment e
        JOIN "user" u ON u.id = e."userId"
        WHERE e."courseId" = $1 AND e.status = 'ACTIVE' AND u.id != $2
        """,
        course_id, exclude_user_id,
    )

    if not rows:
        return {}

    scores = []
    for row in rows:
        signals = await _get_student_signals(row["id"], course_id)
        scores.append(signals)

    if not scores:
        return {}

    keys = ["login_frequency", "avg_score", "time_on_task", "streak", "progress_rate"]
    averages = {}
    for key in keys:
        values = [s[key] for s in scores if s[key] is not None]
        if values:
            averages[key] = round(sum(values) / len(values), 2)

    return averages


async def predict_risk_for_course(course_id: str) -> list[dict]:
    students = await fetch_all(
        """
        SELECT u.id, u.name, u.email
        FROM enrollment e
        JOIN "user" u ON u.id = e."userId"
        WHERE e."courseId" = $1 AND e.status = 'ACTIVE'
        """,
        course_id,
    )

    results = []
    for student in students:
        user_id = student["id"]

        signals = await _get_student_signals(user_id, course_id)
        result = compute_risk(signals)

        now = datetime.now(timezone.utc)
        row = await fetch_one(
            'SELECT id FROM risk_assessment WHERE "userId" = $1 ORDER BY "assessedAt" DESC LIMIT 1',
            user_id,
        )

        if row:
            await execute(
                """
                UPDATE risk_assessment
                SET "riskLevel" = $1, "confidence" = $2, "factors" = $3,
                    "recommendation" = $4, methodology = 'HEURISTIC', "assessedAt" = $5
                WHERE id = $6
                """,
                result.risk_level, result.confidence, result.factors,
                result.recommendation, now, row["id"],
            )
            assessment_id = row["id"]
        else:
            assessment_id = await fetch_val(
                """
                INSERT INTO risk_assessment ("userId", "riskLevel", "confidence", "factors",
                                            "recommendation", methodology, "assessedAt")
                VALUES ($1, $2, $3, $4, $5, 'HEURISTIC', $6)
                RETURNING id
                """,
                user_id, result.risk_level, result.confidence, result.factors,
                result.recommendation, now,
            )

        results.append({
            "id": assessment_id,
            "userId": user_id,
            "riskLevel": result.risk_level,
            "confidence": result.confidence,
            "factors": result.factors,
            "methodology": "HEURISTIC",
            "recommendation": result.recommendation,
            "assessedAt": now,
            "user": {"id": user_id, "name": student["name"], "email": student["email"]},
        })

    return results


async def get_risk_details(user_id: str) -> dict | None:
    latest = await fetch_one(
        """
        SELECT ra.*, u.name, u.email
        FROM risk_assessment ra
        JOIN "user" u ON u.id = ra."userId"
        WHERE ra."userId" = $1
        ORDER BY ra."assessedAt" DESC
        LIMIT 1
        """,
        user_id,
    )

    if not latest:
        return None

    history_rows = await fetch_all(
        """
        SELECT id, "userId", "riskLevel", "confidence", "factors",
               methodology, "recommendation", "assessedAt"
        FROM risk_assessment
        WHERE "userId" = $1
        ORDER BY "assessedAt" DESC
        LIMIT 5
        """,
        user_id,
    )

    enrollment = await fetch_one(
        'SELECT "courseId" FROM enrollment WHERE "userId" = $1 AND status = $2 LIMIT 1',
        user_id, "ACTIVE",
    )

    class_average = {}
    if enrollment:
        class_average = await _compute_class_averages(enrollment["courseId"], user_id)

    history = [
        {
            "id": r["id"],
            "userId": r["userId"],
            "riskLevel": r["riskLevel"],
            "confidence": r["confidence"],
            "factors": r["factors"],
            "methodology": r["methodology"],
            "recommendation": r["recommendation"],
            "assessedAt": r["assessedAt"],
            "user": None,
        }
        for r in history_rows
    ]

    return {
        "id": latest["id"],
        "userId": latest["userId"],
        "riskLevel": latest["riskLevel"],
        "confidence": latest["confidence"],
        "factors": latest["factors"],
        "methodology": latest["methodology"],
        "recommendation": latest["recommendation"],
        "assessedAt": latest["assessedAt"],
        "user": {"id": latest["userId"], "name": latest["name"], "email": latest["email"]},
        "classAverage": class_average,
        "history": history,
    }