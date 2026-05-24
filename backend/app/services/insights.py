import json

from app.core.database import execute, fetch_all, fetch_one
from app.prompts.system_prompts import INSIGHT_PROMPT
from app.services.llm import Provider, generate_safe


async def generate_insights(course_id: str, instructor_id: str) -> list[dict]:
    course = await fetch_one(
        "SELECT id, title FROM course WHERE id = $1",
        course_id,
    )
    if not course:
        return []

    students_rows = await fetch_all(
        """
        SELECT u.id, u.name, u.email,
            up."learningStyle", up."streakDays", up.xp, up.level,
            (SELECT COUNT(*) FROM progress p
             JOIN lesson l ON l.id = p."lessonId"
             JOIN module m ON m.id = l."moduleId"
             WHERE p."userId" = u.id AND m."courseId" = $1 AND p.status = 'COMPLETED') AS completed,
            (SELECT COUNT(*) FROM lesson l
             JOIN module m ON m.id = l."moduleId"
             WHERE m."courseId" = $1) AS total
        FROM enrollment e
        JOIN "user" u ON u.id = e."userId"
        LEFT JOIN "user_profile" up ON up."userId" = u.id
        WHERE e."courseId" = $1 AND e.status = 'ACTIVE'
        """,
        course_id,
    )

    if not students_rows:
        return []

    total_modules = await fetch_one(
        'SELECT COUNT(*) AS cnt FROM module WHERE "courseId" = $1',
        course_id,
    )
    total_module_count = total_modules["cnt"] if total_modules else 0

    student_lines = []
    for s in students_rows:
        progress = (
            (s["completed"] / total_module_count * 100) if total_module_count > 0 else 0
        )
        student_lines.append(
            f"- {s['name']} ({s['email']}): "
            f"progress={progress:.0f}%, streak={s['streakDays']} days, "
            f"XP={s['xp']}, level={s['level']}, style={s['learningStyle'] or 'unknown'}"
        )

    total_students = len(students_rows)
    avg_progress = (
        sum(
            (s["completed"] / total_module_count * 100) if total_module_count > 0 else 0
            for s in students_rows
        )
        / total_students
        if total_students > 0
        else 0
    )

    completed_count = await fetch_one(
        "SELECT COUNT(*) AS cnt FROM enrollment WHERE \"courseId\" = $1 AND status = 'COMPLETED'",
        course_id,
    )
    completion_rate = (
        completed_count["cnt"] / total_students * 100 if total_students > 0 else 0
    )

    at_risk_count = sum(1 for s in students_rows if s["streakDays"] < 3)

    prompt = INSIGHT_PROMPT.format(
        course_title=course["title"],
        total_students=total_students,
        avg_progress=round(avg_progress, 1),
        completion_rate=round(completion_rate, 1),
        at_risk_count=at_risk_count,
        student_details="\n".join(student_lines) or "No student data available.",
    )

    raw = await generate_safe(prompt, json_mode=True, provider=Provider.GROQ)
    data = json.loads(raw)

    created_insights = []
    for item in data.get("insights", []):
        insight_id = await execute(
            """INSERT INTO instructor_insight (id, "instructorId", "courseId", insight, category, severity, "isRead", "createdAt")
               VALUES (gen_random_uuid()::text, $1, $2, $3, $4, $5, false, NOW())
               RETURNING id, "instructorId", "courseId", insight, category, severity, "isRead", "createdAt"
            """,
            instructor_id,
            course_id,
            item["insight"],
            item["category"],
            item["severity"],
        )
        row = await fetch_one(
            """SELECT id, "instructorId", "courseId", insight, category, severity, "isRead", "createdAt"
               FROM instructor_insight WHERE id = $1""",
            insight_id,
        )
        if row:
            created_insights.append(
                {
                    "id": row["id"],
                    "instructorId": row["instructorId"],
                    "courseId": row["courseId"],
                    "insight": row["insight"],
                    "category": row["category"],
                    "severity": row["severity"],
                    "isRead": row["isRead"],
                    "createdAt": row["createdAt"],
                }
            )

    return created_insights
