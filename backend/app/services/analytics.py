from app.core.database import fetch_all, fetch_one, fetch_val, execute


async def get_instructor_analytics(course_id: str) -> dict:
    course = await fetch_one(
        'SELECT id, title, "instructorId" FROM course WHERE id = $1',
        course_id,
    )
    if not course:
        return None

    students_rows = await fetch_all(
        """
        SELECT
            u.id AS user_id,
            u.name,
            u.email,
            up."lastActiveAt",
            m.title AS current_module
        FROM enrollment e
        JOIN "user" u ON u.id = e."userId"
        LEFT JOIN "user_profile" up ON up."userId" = u.id
        LEFT JOIN module m ON m.id = e."currentModuleId"
        WHERE e."courseId" = $1 AND e.status = 'ACTIVE'
        """,
        course_id,
    )

    total_modules = await fetch_val(
        'SELECT COUNT(*) FROM module WHERE "courseId" = $1',
        course_id,
    ) or 0

    student_summaries = []
    total_progress = 0.0
    at_risk_count = 0

    for s in students_rows:
        lesson_count = await fetch_val(
            """
            SELECT COUNT(*) FROM lesson l
            JOIN module m ON m.id = l."moduleId"
            WHERE m."courseId" = $1
            """,
            course_id,
        ) or 0

        completed_count = await fetch_val(
            """
            SELECT COUNT(*) FROM progress p
            JOIN lesson l ON l.id = p."lessonId"
            JOIN module m ON m.id = l."moduleId"
            WHERE p."userId" = $1 AND m."courseId" = $2 AND p.status = 'COMPLETED'
            """,
            s["user_id"],
            course_id,
        ) or 0

        progress_pct = (completed_count / lesson_count * 100) if lesson_count > 0 else 0.0
        total_progress += progress_pct

        latest_risk = await fetch_one(
            """
            SELECT "riskLevel" FROM risk_assessment
            WHERE "userId" = $1
            ORDER BY "assessedAt" DESC
            LIMIT 1
            """,
            s["user_id"],
        )
        risk_level = latest_risk["riskLevel"] if latest_risk else None
        if risk_level in ("HIGH", "MEDIUM"):
            at_risk_count += 1

        mastery_records = await fetch_all(
            'SELECT mastery FROM student_concept_mastery WHERE "userId" = $1',
            s["user_id"],
        )
        heuristic_score = 0.0
        if mastery_records:
            heuristic_score = sum(r["mastery"] for r in mastery_records) / len(mastery_records)

        student_summaries.append({
            "userId": s["user_id"],
            "name": s["name"],
            "email": s["email"],
            "progressPercent": round(progress_pct, 1),
            "heuristicScore": heuristic_score,
            "riskLevel": risk_level,
            "lastActiveAt": s["lastActiveAt"],
            "currentModule": s["current_module"],
        })

    total_students = len(students_rows)
    avg_progress = (total_progress / total_students) if total_students > 0 else 0.0

    completed_count_total = await fetch_val(
        """
        SELECT COUNT(*) FROM enrollment e
        WHERE e."courseId" = $1 AND e.status = 'COMPLETED'
        """,
        course_id,
    ) or 0
    completion_rate = (completed_count_total / total_students * 100) if total_students > 0 else 0.0

    insights_rows = await fetch_all(
        """
        SELECT id, "instructorId", "courseId", insight, category, severity, "isRead", "createdAt"
        FROM instructor_insight
        WHERE "courseId" = $1
        ORDER BY "createdAt" DESC
        LIMIT 10
        """,
        course_id,
    )

    insights = [
        {
            "id": r["id"],
            "instructorId": r["instructorId"],
            "courseId": r["courseId"],
            "insight": r["insight"],
            "category": r["category"],
            "severity": r["severity"],
            "isRead": r["isRead"],
            "createdAt": r["createdAt"],
        }
        for r in insights_rows
    ]

    return {
        "courseId": course_id,
        "totalStudents": total_students,
        "avgProgress": round(avg_progress, 1),
        "completionRate": round(completion_rate, 1),
        "atRiskCount": at_risk_count,
        "students": student_summaries,
        "insights": insights,
    }