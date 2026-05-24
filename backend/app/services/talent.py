from datetime import datetime, timezone

from app.core.database import fetch_all, fetch_val, execute
from app.services.talent_heuristic import (
    compute_talent,
    normalize_quiz_score,
    normalize_completion_rate,
    normalize_learning_velocity,
    normalize_streak_consistency,
    normalize_level_progression,
)


async def _get_student_talent_signals(user_id: str, course_id: str) -> dict[str, float]:
    avg_score = await fetch_val(
        """
        SELECT AVG(a.score)
        FROM assessment a
        JOIN module m ON m.id = a."moduleId"
        WHERE a."userId" = $1 AND m."courseId" = $2 AND a.score IS NOT NULL
        """,
        user_id, course_id,
    )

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

    active_days = await fetch_val(
        """
        SELECT COUNT(DISTINCT DATE(p."createdAt"))
        FROM progress p
        JOIN lesson l ON l.id = p."lessonId"
        JOIN module m ON m.id = l."moduleId"
        WHERE p."userId" = $1 AND m."courseId" = $2
        """,
        user_id, course_id,
    ) or 1

    streak_days = await fetch_val(
        'SELECT "streakDays" FROM user_profile WHERE "userId" = $1',
        user_id,
    ) or 0

    xp = await fetch_val(
        'SELECT xp FROM user_profile WHERE "userId" = $1',
        user_id,
    ) or 0

    avg_class_xp = await fetch_val(
        """
        SELECT COALESCE(AVG(up.xp), 0)
        FROM enrollment e
        JOIN user_profile up ON up."userId" = e."userId"
        WHERE e."courseId" = $1 AND e.status = 'ACTIVE'
        """,
        course_id,
    ) or 1

    return {
        "avg_quiz_score": normalize_quiz_score(avg_score),
        "completion_rate": normalize_completion_rate(completed, total),
        "learning_velocity": normalize_learning_velocity(completed, active_days),
        "streak_consistency": normalize_streak_consistency(streak_days),
        "level_progression": normalize_level_progression(xp, avg_class_xp),
    }


async def detect_talent_for_course(course_id: str) -> list[dict]:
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
    now = datetime.now(timezone.utc)

    for student in students:
        user_id = student["id"]
        signals = await _get_student_talent_signals(user_id, course_id)
        result = compute_talent(signals)

        await execute(
            """
            INSERT INTO talent_assessment (id, "userId", "courseId", "talentLevel", "compositeScore", confidence, factors, "assessedAt")
            VALUES (gen_random_uuid()::text, $1, $2, $3, $4, $5, $6, $7)
            ON CONFLICT ("userId", "courseId") DO UPDATE SET
                "talentLevel" = EXCLUDED."talentLevel",
                "compositeScore" = EXCLUDED."compositeScore",
                confidence = EXCLUDED.confidence,
                factors = EXCLUDED.factors,
                "assessedAt" = EXCLUDED."assessedAt"
            """,
            user_id, course_id, result.talent_level, result.composite_score,
            result.confidence, result.factors, now,
        )

        results.append({
            "userId": user_id,
            "name": student["name"],
            "email": student["email"],
            "talentLevel": result.talent_level,
            "compositeScore": result.composite_score,
            "confidence": result.confidence,
            "factors": result.factors,
            "recommendation": result.recommendation,
        })

    results.sort(key=lambda r: r["compositeScore"], reverse=True)
    return results


async def get_talent_for_course(course_id: str) -> list[dict]:
    rows = await fetch_all(
        """
        SELECT ta."userId", ta."talentLevel", ta."compositeScore", ta.confidence, ta.factors, ta."assessedAt",
               u.name, u.email
        FROM talent_assessment ta
        JOIN "user" u ON u.id = ta."userId"
        WHERE ta."courseId" = $1
        ORDER BY ta."compositeScore" DESC
        """,
        course_id,
    )

    results = []
    for r in rows:
        results.append({
            "userId": r["userId"],
            "name": r["name"],
            "email": r["email"],
            "talentLevel": r["talentLevel"],
            "compositeScore": r["compositeScore"],
            "confidence": r["confidence"],
            "factors": r["factors"] if isinstance(r["factors"], list) else [],
            "recommendation": "",
            "assessedAt": r["assessedAt"],
        })

    from app.services.talent_heuristic import TALENT_RECOMMENDATIONS
    for r in results:
        r["recommendation"] = TALENT_RECOMMENDATIONS.get(r["talentLevel"], "")

    return results
