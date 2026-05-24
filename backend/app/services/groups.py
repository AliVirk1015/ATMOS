import json

from app.core.database import execute, fetch_all, fetch_one
from app.prompts.system_prompts import GROUP_MATCH_PROMPT
from app.services.llm import Provider, generate_safe


async def match_study_groups(course_id: str) -> list[dict]:
    course = await fetch_one(
        "SELECT id, title FROM course WHERE id = $1",
        course_id,
    )
    if not course:
        return []

    students_rows = await fetch_all(
        """
        SELECT u.id, u.name, u.email,
            up."learningStyle", up.xp, up.level,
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
            f"- id:{s['id']} name:{s['name']} progress:{progress:.0f}% "
            f"XP:{s['xp']} level:{s['level']} style:{s['learningStyle'] or 'unknown'}"
        )

    prompt = GROUP_MATCH_PROMPT.format(
        course_title=course["title"],
        num_students=len(students_rows),
        student_profiles="\n".join(student_lines) or "No student data available.",
    )

    raw = await generate_safe(prompt, json_mode=True, provider=Provider.GROQ)
    data = json.loads(raw)

    await execute('DELETE FROM study_group WHERE "courseId" = $1', course_id)

    created_groups = []
    for g in data.get("groups", []):
        match_reason_json = json.dumps(
            {
                "strategy": g["matchReason"]["strategy"],
                "complementarySkills": g["matchReason"]["complementarySkills"],
                "description": g["matchReason"]["description"],
            }
        )
        group_id = await execute(
            """INSERT INTO study_group (id, "courseId", name, "studentIds", "matchReason", "createdAt")
               VALUES (gen_random_uuid()::text, $1, $2, $3::jsonb, $4::jsonb, NOW())
               RETURNING id
            """,
            course_id,
            g["name"],
            json.dumps(g["studentIds"]),
            match_reason_json,
        )

        row = await fetch_one(
            """SELECT id, "courseId", name, "studentIds", "matchReason", "createdAt"
               FROM study_group WHERE id = $1""",
            group_id,
        )
        if row:
            mr = (
                row["matchReason"]
                if isinstance(row["matchReason"], dict)
                else (json.loads(row["matchReason"]) if row["matchReason"] else {})
            )
            created_groups.append(
                {
                    "id": row["id"],
                    "courseId": row["courseId"],
                    "name": row["name"],
                    "studentIds": row["studentIds"]
                    if isinstance(row["studentIds"], list)
                    else json.loads(row["studentIds"]),
                    "matchReason": mr,
                    "createdAt": row["createdAt"],
                }
            )

    return created_groups


async def get_study_groups(course_id: str) -> list[dict]:
    rows = await fetch_all(
        """SELECT id, "courseId", name, "studentIds", "matchReason", "createdAt"
           FROM study_group WHERE "courseId" = $1
           ORDER BY "createdAt" DESC""",
        course_id,
    )

    groups = []
    for r in rows:
        mr = (
            r["matchReason"]
            if isinstance(r["matchReason"], dict)
            else (json.loads(r["matchReason"]) if r["matchReason"] else None)
        )
        groups.append(
            {
                "id": r["id"],
                "courseId": r["courseId"],
                "name": r["name"],
                "studentIds": r["studentIds"]
                if isinstance(r["studentIds"], list)
                else json.loads(r["studentIds"]),
                "matchReason": mr,
                "createdAt": r["createdAt"],
            }
        )
    return groups
