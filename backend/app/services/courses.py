from app.core.database import fetch_all, fetch_one, fetch_val, execute


async def get_courses(type_filter=None, language=None, status="PUBLISHED", user_id=None):
    sql = """
        SELECT c.*, u.name AS instructor_name,
               (SELECT COUNT(*) FROM module m WHERE m."courseId" = c.id) AS module_count
        FROM course c
        LEFT JOIN "user" u ON c."instructorId" = u.id
        WHERE c.status = $1
    """
    args = [status]

    param_idx = 2
    if type_filter:
        sql += f" AND c.type = ${param_idx}"
        args.append(type_filter)
        param_idx += 1
    if language:
        sql += f" AND c.language = ${param_idx}"
        args.append(language)
        param_idx += 1

    sql += ' ORDER BY c."createdAt" DESC'
    rows = await fetch_all(sql, *args)

    enrollment_map = {}
    if user_id and rows:
        course_ids = [r["id"] for r in rows]
        placeholders = ",".join(f"${i+2}" for i in range(len(course_ids)))
        enrollments = await fetch_all(
            f'SELECT "courseId", status FROM enrollment WHERE "userId" = $1 AND "courseId" IN ({placeholders})',
            user_id, *course_ids
        )
        enrollment_map = {e["courseId"]: e["status"] for e in enrollments}

    results = []
    for r in rows:
        results.append({
            "id": r["id"],
            "title": r["title"],
            "slug": r["slug"],
            "description": r["description"],
            "type": r["type"],
            "status": r["status"],
            "price": r["price"],
            "duration": r["duration"],
            "language": r["language"],
            "thumbnailUrl": r["thumbnailUrl"],
            "tags": r["tags"] or [],
            "instructor": {"id": r["instructorId"], "name": r["instructor_name"]} if r["instructor_name"] else None,
            "moduleCount": r["module_count"],
            "enrollmentStatus": enrollment_map.get(r["id"]),
            "createdAt": r["createdAt"],
        })

    return results


async def get_course_by_id(course_id):
    row = await fetch_one(
        """SELECT c.*, u.name AS instructor_name
           FROM course c
           LEFT JOIN "user" u ON c."instructorId" = u.id
           WHERE c.id = $1""",
        course_id,
    )
    if not row:
        return None

    module_count = await fetch_val(
        'SELECT COUNT(*) FROM module WHERE "courseId" = $1', row["id"]
    )

    return {
        "id": row["id"],
        "title": row["title"],
        "slug": row["slug"],
        "description": row["description"],
        "type": row["type"],
        "status": row["status"],
        "price": row["price"],
        "duration": row["duration"],
        "language": row["language"],
        "thumbnailUrl": row["thumbnailUrl"],
        "tags": row["tags"] or [],
        "instructor": {"id": row["instructorId"], "name": row["instructor_name"]} if row["instructor_name"] else None,
        "moduleCount": module_count,
        "enrollmentStatus": None,
        "createdAt": row["createdAt"],
    }


async def get_modules(course_id, user_id=None):
    course = await fetch_one('SELECT id FROM course WHERE id = $1', course_id)
    if not course:
        return None

    module_rows = await fetch_all(
        'SELECT * FROM module WHERE "courseId" = $1 ORDER BY "order" ASC',
        course_id,
    )

    lp = None
    is_adaptive = False
    if user_id:
        lp = await fetch_one(
            'SELECT "moduleOrder" FROM learning_path WHERE "userId" = $1 AND "courseId" = $2',
            user_id, course_id,
        )

    modules = [dict(r) for r in module_rows]

    if lp and lp["moduleOrder"]:
        is_adaptive = True
        module_map = {m["id"]: dict(m) for m in modules}
        ordered = []
        for idx, mid in enumerate(lp["moduleOrder"]):
            if mid in module_map:
                m = module_map.pop(mid)
                m["adaptiveOrder"] = idx
                m["isAdapted"] = m["order"] != idx
                ordered.append(m)
        for m in module_map.values():
            m["adaptiveOrder"] = None
            m["isAdapted"] = False
            ordered.append(m)
        modules_data = ordered
    else:
        modules_data = [{**dict(m), "adaptiveOrder": None, "isAdapted": False} for m in modules]

    for m in modules_data:
        m["lessonCount"] = await fetch_val(
            'SELECT COUNT(*) FROM lesson WHERE "moduleId" = $1', m["id"]
        )

    return {"courseId": course_id, "modules": modules_data, "isAdaptiveOrder": is_adaptive}


async def get_lessons(module_id, course_id, user_id=None):
    module = await fetch_one(
        'SELECT id FROM module WHERE id = $1 AND "courseId" = $2',
        module_id, course_id,
    )
    if not module:
        return None

    lesson_rows = await fetch_all(
        'SELECT * FROM lesson WHERE "moduleId" = $1 ORDER BY "order" ASC',
        module_id,
    )

    progress_map = {}
    if user_id:
        lesson_ids = [r["id"] for r in lesson_rows]
        if lesson_ids:
            placeholders = ",".join(f"${i+1}" for i in range(len(lesson_ids)))
            progress_rows = await fetch_all(
                f'SELECT "lessonId", status FROM progress WHERE "userId" = ${len(lesson_ids)+1} AND "lessonId" IN ({placeholders})',
                *lesson_ids, user_id,
            )
            for p in progress_rows:
                progress_map[p["lessonId"]] = p["status"]

    lessons_data = []
    for r in lesson_rows:
        lessons_data.append({
            "id": r["id"],
            "moduleId": r["moduleId"],
            "title": r["title"],
            "contentType": r["contentType"],
            "contentUrl": r["contentUrl"],
            "duration": r["duration"],
            "order": r["order"],
            "progressStatus": progress_map.get(r["id"]),
        })

    return {"courseId": course_id, "moduleId": module_id, "lessons": lessons_data}
