from __future__ import annotations

import json
import uuid
from datetime import datetime

from app.core.database import execute, fetch_all, fetch_one, fetch_val
from app.prompts.lms_prompts import LEARNING_PATH_PROMPT
from app.services.llm import Provider, generate_structured


def _parse_jsonb(val):
    if isinstance(val, str):
        return json.loads(val)
    return val


async def generate_learning_path(user_id: str, course_id: str) -> dict:
    course = await fetch_one('SELECT * FROM course WHERE id = $1', course_id)
    if not course:
        raise ValueError("Course not found.")

    profile = await fetch_one(
        'SELECT * FROM user_profile WHERE "userId" = $1', user_id,
    )
    background = profile["background"] or "Not specified" if profile else "Not specified"
    goals = ", ".join(profile["goals"]) if profile and profile["goals"] else "Not specified"

    assessment = await fetch_one(
        """SELECT a.* FROM assessment a
           JOIN module m ON a."moduleId" = m.id
           WHERE a."userId" = $1 AND m."courseId" = $2
           ORDER BY a."createdAt" DESC LIMIT 1""",
        user_id, course_id,
    )

    weak_areas = []
    strong_areas = []
    total_answered = 0
    correct_count = 0

    if assessment:
        questions_raw = _parse_jsonb(assessment["questions"])
        responses_raw = _parse_jsonb(assessment["responses"]) if assessment.get("responses") else []
        total_answered = len(responses_raw)
        correct_count = sum(1 for r in responses_raw if r.get("correct", False))

        for r in responses_raw:
            qi = r.get("question_index")
            if qi is not None and qi < len(questions_raw):
                topic = questions_raw[qi].get("topic", "general")
                if r.get("correct", False):
                    strong_areas.append(topic)
                else:
                    weak_areas.append(topic)

    weak_areas = list(set(weak_areas)) or ["general"]
    strong_areas = list(set(strong_areas)) or []
    accuracy = round((correct_count / total_answered * 100) if total_answered else 0)

    modules = await fetch_all(
        'SELECT * FROM module WHERE "courseId" = $1 ORDER BY "order" ASC',
        course_id,
    )
    if not modules:
        raise ValueError("No modules found for this course.")

    module_catalog_lines = []
    for m in modules:
        lesson_count = await fetch_val(
            'SELECT COUNT(*) FROM lesson WHERE "moduleId" = $1', m["id"]
        )
        module_catalog_lines.append(
            f'ID: {m["id"]} | Title: {m["title"]} | Description: {m.get("description", "")} | Lessons: {lesson_count}'
        )

    prompt = LEARNING_PATH_PROMPT.format(
        background=background,
        goals=goals,
        total_answered=total_answered or 0,
        correct_count=correct_count or 0,
        accuracy_pct=accuracy,
        weak_areas=", ".join(weak_areas),
        strong_areas=", ".join(strong_areas) if strong_areas else "none identified yet",
        module_catalog="\n".join(module_catalog_lines),
    )

    try:
        result = await generate_structured(prompt, provider=Provider.GROQ)
    except Exception:
        result = _fallback_path(modules)

    module_order = result.get("module_order", [])
    recommendations = result.get("recommendations", {})
    reasoning = result.get("reasoning", "Default ordering — AI personalization unavailable.")

    valid_ids = {m["id"] for m in modules}
    ordered_ids = [mid for mid in module_order if mid in valid_ids]
    for m in modules:
        if m["id"] not in ordered_ids:
            ordered_ids.append(m["id"])
    recommendations = {k: v for k, v in recommendations.items() if k in valid_ids}

    now = datetime.utcnow()
    existing = await fetch_one(
        'SELECT id FROM learning_path WHERE "userId" = $1 AND "courseId" = $2',
        user_id, course_id,
    )

    if existing:
        await execute(
            """UPDATE learning_path
               SET "moduleOrder" = $1::jsonb, recommendations = $2::jsonb,
                   "generatedPath" = $3::jsonb, "updatedAt" = $4
               WHERE id = $5""",
            json.dumps(ordered_ids), json.dumps(recommendations),
            json.dumps(result), now, existing["id"],
        )
    else:
        lpid = str(uuid.uuid4())
        await execute(
            """INSERT INTO learning_path
               (id, "userId", "courseId", "moduleOrder", recommendations, "generatedPath", "createdAt", "updatedAt")
               VALUES ($1, $2, $3, $4::jsonb, $5::jsonb, $6::jsonb, $7, $7)""",
            lpid, user_id, course_id, json.dumps(ordered_ids),
            json.dumps(recommendations), json.dumps(result), now,
        )

    module_map = {m["id"]: dict(m) for m in modules}
    enriched = []
    for idx, mid in enumerate(ordered_ids):
        if mid in module_map:
            m = module_map[mid]
            lesson_count = await fetch_val(
                'SELECT COUNT(*) FROM lesson WHERE "moduleId" = $1', m["id"]
            )
            enriched.append({
                "id": m["id"],
                "title": m["title"],
                "description": m.get("description"),
                "order": m["order"],
                "adaptiveOrder": idx,
                "isAdapted": m["order"] != idx,
                "estimatedMinutes": m["estimatedMinutes"],
                "lessonCount": lesson_count,
            })

    return {
        "course_id": course_id,
        "modules": enriched,
        "module_order": ordered_ids,
        "recommendations": recommendations,
        "reasoning": reasoning,
    }


def _fallback_path(modules):
    return {
        "module_order": [m["id"] for m in modules],
        "recommendations": {m["id"]: "Default ordering." for m in modules},
        "reasoning": "Default ordering — AI personalization unavailable.",
    }


# ─── Get ──────────────────────────────────────────────────────────────────────

async def get_learning_paths(user_id: str, course_id: str | None = None) -> list[dict]:
    profile = await fetch_one(
        'SELECT * FROM user_profile WHERE "userId" = $1', user_id,
    )
    if not profile:
        raise ValueError("User profile not found.")

    if course_id:
        lps = await fetch_all(
            'SELECT * FROM learning_path WHERE "userId" = $1 AND "courseId" = $2 ORDER BY "updatedAt" DESC',
            user_id, course_id,
        )
    else:
        lps = await fetch_all(
            'SELECT * FROM learning_path WHERE "userId" = $1 ORDER BY "updatedAt" DESC',
            user_id,
        )

    if not lps:
        return []

    course_ids = [lp["courseId"] for lp in lps]
    placeholders = ",".join(f"${i+1}" for i in range(len(course_ids)))

    courses_raw = await fetch_all(
        f'SELECT id, title, slug FROM course WHERE id IN ({placeholders})',
        *course_ids,
    )
    course_map = {c["id"]: c for c in courses_raw}

    modules_raw = await fetch_all(
        f'SELECT * FROM module WHERE "courseId" IN ({placeholders}) ORDER BY "order"',
        *course_ids,
    )
    modules_by_course: dict[str, list[dict]] = {}
    for m in modules_raw:
        modules_by_course.setdefault(m["courseId"], []).append(dict(m))

    module_ids = [m["id"] for m in modules_raw]
    if not module_ids:
        return []

    m_placeholders = ",".join(f"${i+1}" for i in range(len(module_ids)))
    lessons_raw = await fetch_all(
        f'SELECT id, "moduleId" FROM lesson WHERE "moduleId" IN ({m_placeholders})',
        *module_ids,
    )
    lesson_to_module = {l["id"]: l["moduleId"] for l in lessons_raw}
    all_lesson_ids = list(lesson_to_module.keys())

    progress_map: dict[str, str] = {}
    if all_lesson_ids:
        p_placeholders = ",".join(f"${i+1}" for i in range(len(all_lesson_ids)))
        progress_raw = await fetch_all(
            f'SELECT "lessonId", status FROM progress WHERE "userId" = ${len(all_lesson_ids)+1} AND "lessonId" IN ({p_placeholders})',
            *all_lesson_ids, user_id,
        )
        for p in progress_raw:
            progress_map[p["lessonId"]] = p["status"]

    results = []
    for lp in lps:
        course = course_map.get(lp["courseId"])
        if not course:
            continue

        modules = modules_by_course.get(lp["courseId"], [])
        raw_order = _parse_jsonb(lp["moduleOrder"])
        raw_recs = _parse_jsonb(lp["recommendations"]) if lp.get("recommendations") else {}
        raw_generated = _parse_jsonb(lp["generatedPath"]) if lp.get("generatedPath") else {}

        valid_ids = {m["id"] for m in modules}
        raw_recs = {k: v for k, v in raw_recs.items() if k in valid_ids} if isinstance(raw_recs, dict) else {}
        ordered_ids = [mid for mid in raw_order if mid in valid_ids]
        for m in modules:
            if m["id"] not in ordered_ids:
                ordered_ids.append(m["id"])

        module_map = {m["id"]: m for m in modules}
        enriched = []
        total_lessons = 0
        total_completed = 0

        for idx, mid in enumerate(ordered_ids):
            m = module_map.get(mid)
            if not m:
                continue

            module_lesson_ids = [lid for lid, mod in lesson_to_module.items() if mod == mid]
            mod_total = len(module_lesson_ids)
            mod_completed = sum(1 for lid in module_lesson_ids if progress_map.get(lid) == "COMPLETED")
            total_lessons += mod_total
            total_completed += mod_completed

            if mod_completed == mod_total and mod_total > 0:
                mod_status = "COMPLETED"
            elif mod_completed > 0:
                mod_status = "IN_PROGRESS"
            else:
                mod_status = "NOT_STARTED"

            enriched.append({
                "id": m["id"],
                "title": m["title"],
                "description": m.get("description"),
                "order": m["order"],
                "adaptiveOrder": idx,
                "isAdapted": m["order"] != idx,
                "estimatedMinutes": m["estimatedMinutes"],
                "lessonCount": mod_total,
                "completedLessonCount": mod_completed,
                "progressPercent": round(mod_completed / mod_total * 100, 1) if mod_total else 0.0,
                "status": mod_status,
            })

        results.append({
            "course_id": lp["courseId"],
            "course_title": course["title"],
            "course_slug": course["slug"],
            "modules": enriched,
            "recommendations": raw_recs,
            "reasoning": raw_generated.get("reasoning") if isinstance(raw_generated, dict) else None,
            "overallProgress": round(total_completed / total_lessons * 100, 1) if total_lessons else 0.0,
        })

    return results
