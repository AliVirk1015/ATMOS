from __future__ import annotations

import json
import uuid
from datetime import datetime

from app.core.database import execute, fetch_all, fetch_one


async def enroll_user(user_id: str, course_id: str) -> dict:
    course = await fetch_one(
        "SELECT * FROM course WHERE id = $1 AND status = 'PUBLISHED'", course_id,
    )
    if not course:
        raise ValueError("Course not found or not published.")

    profile = await fetch_one(
        'SELECT * FROM user_profile WHERE "userId" = $1', user_id,
    )
    if not profile:
        raise ValueError("User profile not found.")

    existing = await fetch_one(
        'SELECT id FROM enrollment WHERE "userId" = $1 AND "courseId" = $2',
        user_id, course_id,
    )
    if existing:
        raise ValueError("Already enrolled in this course.")

    first_module = await fetch_one(
        'SELECT id FROM module WHERE "courseId" = $1 ORDER BY "order" LIMIT 1',
        course_id,
    )

    enrollment_id = str(uuid.uuid4())
    now = datetime.utcnow()

    await execute(
        """INSERT INTO enrollment (id, "userId", "courseId", status, "currentModuleId", "enrolledAt", "updatedAt")
           VALUES ($1, $2, $3, $4, $5, $6, $6)""",
        enrollment_id, user_id, course_id, "ACTIVE",
        first_module["id"] if first_module else None, now,
    )

    path_created = await _ensure_learning_path(user_id, course_id)

    return {
        "id": enrollment_id,
        "user_id": user_id,
        "course_id": course_id,
        "status": "ACTIVE",
        "current_module_id": first_module["id"] if first_module else None,
        "enrolled_at": now,
        "course_title": course["title"],
        "path_created": path_created,
    }


async def _ensure_learning_path(user_id: str, course_id: str) -> bool:
    existing = await fetch_one(
        'SELECT id FROM learning_path WHERE "userId" = $1 AND "courseId" = $2',
        user_id, course_id,
    )
    if existing:
        return False

    modules = await fetch_all(
        'SELECT id FROM module WHERE "courseId" = $1 ORDER BY "order" ASC',
        course_id,
    )
    if not modules:
        return False

    module_ids = [m["id"] for m in modules]
    now = datetime.utcnow()
    lpid = str(uuid.uuid4())
    await execute(
        """INSERT INTO learning_path (id, "userId", "courseId", "moduleOrder", recommendations, "generatedPath", "createdAt", "updatedAt")
           VALUES ($1, $2, $3, $4::jsonb, '{}'::jsonb, '{}'::jsonb, $5, $5)""",
        lpid, user_id, course_id, json.dumps(module_ids), now,
    )
    return True
