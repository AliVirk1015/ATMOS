from __future__ import annotations

from datetime import datetime

from app.core.database import fetch_all, fetch_one
from app.services.learning_path import get_learning_paths


async def get_student_dashboard(user_id: str) -> dict:
    profile = await fetch_one(
        'SELECT * FROM user_profile WHERE "userId" = $1',
        user_id,
    )
    if not profile:
        raise ValueError("User profile not found.")

    badges = await fetch_all(
        'SELECT * FROM badge WHERE "userId" = $1 ORDER BY "earnedAt" DESC',
        user_id,
    )

    enrollments = await fetch_all(
        """SELECT e.*, c.title AS course_title, c.slug, m.title AS current_module_title
           FROM enrollment e
           JOIN course c ON e."courseId" = c.id
           LEFT JOIN module m ON e."currentModuleId" = m.id
           WHERE e."userId" = $1 AND e.status = 'ACTIVE'
           ORDER BY e."enrolledAt" DESC""",
        user_id,
    )

    course_ids = [e["courseId"] for e in enrollments]

    progress_rows = []
    lesson_rows = []
    if course_ids:
        placeholders = ",".join(f"${i + 1}" for i in range(len(course_ids)))

        progress_rows = await fetch_all(
            f"""SELECT p.id, p."lessonId", p.status, p."updatedAt", p.score, p."timeSpentSeconds",
                       l.title AS lesson_title, l."moduleId", l."order" AS lesson_order,
                       l."contentType", l.duration,
                       m.title AS module_title, m."courseId",
                       c.title AS course_title
                FROM progress p
                JOIN lesson l ON p."lessonId" = l.id
                JOIN module m ON l."moduleId" = m.id
                JOIN course c ON m."courseId" = c.id
                WHERE p."userId" = ${len(course_ids) + 1}
                  AND m."courseId" IN ({placeholders})
                ORDER BY p."updatedAt" DESC""",
            *course_ids,
            user_id,
        )

        lesson_rows = await fetch_all(
            f"""SELECT l.id, l.title, l."order", l."moduleId", l."contentType", l.duration,
                       m.title AS module_title, m."courseId",
                       c.title AS course_title
                FROM lesson l
                JOIN module m ON l."moduleId" = m.id
                JOIN course c ON m."courseId" = c.id
                WHERE m."courseId" IN ({placeholders})
                ORDER BY m."order", l."order" ASC""",
            *course_ids,
        )

    risk = await fetch_one(
        'SELECT * FROM risk_assessment WHERE "userId" = $1 ORDER BY "assessedAt" DESC LIMIT 1',
        user_id,
    )

    progress_map: dict[str, dict] = {p["lessonId"]: p for p in progress_rows}

    active_enrollments = []
    upcoming_lessons = []
    overall_total = 0
    overall_completed = 0

    for e in enrollments:
        course_id = e["courseId"]
        course_lessons = [
            lesson for lesson in lesson_rows if lesson["courseId"] == course_id
        ]
        total = len(course_lessons)
        completed = sum(
            1
            for lesson in course_lessons
            if progress_map.get(lesson["id"], {}).get("status") == "COMPLETED"
        )
        overall_total += total
        overall_completed += completed
        progress_pct = round(completed / total * 100, 1) if total else 0.0

        active_enrollments.append(
            {
                "course_id": course_id,
                "course_title": e["course_title"],
                "course_slug": e["slug"],
                "enrollment_status": e["status"],
                "current_module_id": e.get("currentModuleId"),
                "current_module_title": e.get("current_module_title"),
                "completed_lessons": completed,
                "total_lessons": total,
                "progress_percent": progress_pct,
            }
        )

        current_module_id = e.get("currentModuleId")
        if current_module_id:
            module_lessons = sorted(
                [
                    lesson
                    for lesson in course_lessons
                    if lesson["moduleId"] == current_module_id
                ],
                key=lambda x: x["order"],
            )
            for lesson in module_lessons:
                if progress_map.get(lesson["id"], {}).get("status") != "COMPLETED":
                    upcoming_lessons.append(
                        {
                            "lesson_id": lesson["id"],
                            "lesson_title": lesson["title"],
                            "module_id": current_module_id,
                            "module_title": lesson["module_title"],
                            "course_id": course_id,
                            "course_title": e["course_title"],
                        }
                    )
                    break

    recent_progress_list = []
    for p in progress_rows[:10]:
        recent_progress_list.append(
            {
                "id": p.get("id"),
                "lessonId": p["lessonId"],
                "userId": user_id,
                "status": p["status"],
                "score": p.get("score"),
                "timeSpentSeconds": p.get("timeSpentSeconds", 0),
                "completedAt": p.get("completedAt"),
                "createdAt": p.get("createdAt"),
                "updatedAt": p["updatedAt"],
            }
        )

    actions = await _compute_actions(
        profile,
        enrollments,
        upcoming_lessons,
        risk,
    )

    # ── Learning path ─────────────────────────────────────────────────────────
    learning_path_enriched = None
    current_module_data = None
    recommended_lessons_for_frontend = []

    try:
        enrolled_courses = [e["courseId"] for e in enrollments]
        if enrolled_courses:
            paths = await get_learning_paths(user_id, enrolled_courses[0])
            if paths:
                lp = paths[0]
                # Build generatedPath nodes for the timeline
                generated_path = []
                for mod in lp.get("modules", []):
                    generated_path.append(
                        {
                            "moduleId": mod["id"],
                            "title": mod["title"],
                            "status": mod.get("status", "NOT_STARTED"),
                            "reason": lp.get("recommendations", {}).get(
                                mod["id"], "Recommended module"
                            ),
                            "estimatedMinutes": mod.get("estimatedMinutes", 0),
                        }
                    )

                learning_path_enriched = {
                    "id": "",
                    "userId": user_id,
                    "courseId": enrolled_courses[0],
                    "moduleOrder": [m["id"] for m in lp.get("modules", [])],
                    "recommendations": (
                        [
                            {"moduleId": k, "reason": v, "priority": 0}
                            for k, v in lp.get("recommendations", {}).items()
                        ]
                        if isinstance(lp.get("recommendations"), dict)
                        else None
                    ),
                    "generatedPath": generated_path,
                    "createdAt": "",
                    "updatedAt": "",
                }

                # Current module from first enrollment's learning path
                first_active = enrollments[0] if enrollments else None
                if first_active and first_active.get("currentModuleId"):
                    for mod in lp.get("modules", []):
                        if mod["id"] == first_active["currentModuleId"]:
                            current_module_data = {
                                "id": mod["id"],
                                "courseId": enrolled_courses[0],
                                "title": mod["title"],
                                "description": mod.get("description"),
                                "order": mod.get("order", 0),
                                "estimatedMinutes": mod.get("estimatedMinutes", 0),
                                "createdAt": "",
                                "updatedAt": "",
                            }
                            break
    except Exception:
        pass

    # ── Recommended lessons ──────────────────────────────────────────────────
    for ul in upcoming_lessons:
        recommended_lessons_for_frontend.append(
            {
                "id": ul["lesson_id"],
                "moduleId": ul["module_id"],
                "title": ul["lesson_title"],
                "contentType": "VIDEO",
                "duration": 0,
                "order": 0,
                "contentUrl": None,
                "createdAt": "",
                "updatedAt": "",
            }
        )

    overall_progress_pct = (
        round(overall_completed / overall_total * 100, 1) if overall_total else 0.0
    )

    # ── Mastery ─────────────────────────────────────────────────────────────
    mastery_records = await fetch_all(
        'SELECT mastery FROM student_concept_mastery WHERE "userId" = $1',
        user_id
    )
    heuristic_score = 0.0
    if mastery_records:
        heuristic_score = sum(r["mastery"] for r in mastery_records) / len(mastery_records)

    # ── Build frontend-shaped response ───────────────────────────────────────
    return {
        # New frontend-facing fields
        "profile": {
            "id": profile["id"],
            "userId": profile["userId"],
            "role": profile["role"],
            "background": profile.get("background"),
            "goals": profile.get("goals") or [],
            "preferredLanguage": profile.get("preferredLanguage", "en"),
            "learningStyle": profile.get("learningStyle"),
            "xp": profile.get("xp", 0),
            "level": profile.get("level", 1),
            "streakDays": profile.get("streakDays", 0),
            "lastActiveAt": profile.get("lastActiveAt"),
            "onboarded": profile.get("onboarded", False),
            "createdAt": profile.get("createdAt"),
            "updatedAt": profile.get("updatedAt"),
        },
        "enrollments": [
            {
                "id": e["id"],
                "userId": user_id,
                "courseId": e["courseId"],
                "status": e["status"],
                "currentModuleId": e.get("currentModuleId"),
                "enrolledAt": e["enrolledAt"],
                "completedAt": e.get("completedAt"),
                "updatedAt": e["updatedAt"],
            }
            for e in enrollments
        ],
        "learningPath": learning_path_enriched,
        "recentProgress": recent_progress_list,
        "badges": [
            {
                "id": b["id"],
                "userId": user_id,
                "type": b["type"],
                "name": b["name"],
                "description": b.get("description"),
                "icon": b.get("icon"),
                "xpReward": b.get("xpReward", 0),
                "earnedAt": b["earnedAt"],
            }
            for b in badges
        ],
        "overallProgressPercent": overall_progress_pct,
        "currentModule": current_module_data,
        "recommendedLessons": recommended_lessons_for_frontend,
        "heuristicScore": heuristic_score,
        # Backward-compat fields
        "user_id": user_id,
        "xp": profile["xp"] or 0,
        "level": profile["level"] or 1,
        "streak_days": profile["streakDays"] or 0,
        "onboarded": profile["onboarded"],
        "badges_flat": [
            {
                "id": b["id"],
                "name": b["name"],
                "type": b["type"],
                "description": b.get("description"),
                "icon": b.get("icon"),
                "xp_reward": b.get("xpReward", 0),
            }
            for b in badges
        ],
        "active_enrollments": active_enrollments,
        "upcoming_lessons": upcoming_lessons,
        "recent_activity": [
            {
                "lesson_id": p["lessonId"],
                "lesson_title": p["lesson_title"],
                "module_title": p["module_title"],
                "course_title": p["course_title"],
                "status": p["status"],
                "updated_at": p["updatedAt"],
            }
            for p in progress_rows[:5]
        ],
        "recommended_actions": actions,
    }


async def _compute_actions(
    profile: dict,
    enrollments: list[dict],
    upcoming_lessons: list[dict],
    risk: dict | None,
) -> list[dict]:
    actions = []

    if not profile["onboarded"]:
        actions.append(
            {
                "type": "complete_onboarding",
                "message": "Complete your onboarding assessment to get a personalized learning path",
                "priority": 1,
                "link": "/onboarding",
            }
        )

    if upcoming_lessons:
        ul = upcoming_lessons[0]
        actions.append(
            {
                "type": "continue_lesson",
                "message": f"Continue with '{ul['lesson_title']}' in {ul['module_title']}",
                "priority": 1,
                "link": f"/courses/{ul['course_id']}/modules/{ul['module_id']}/lessons/{ul['lesson_id']}",
            }
        )

    if not enrollments:
        actions.append(
            {
                "type": "browse_courses",
                "message": "Browse and enroll in a course to start learning",
                "priority": 2,
                "link": "/courses",
            }
        )

    streak = profile["streakDays"] or 0
    last_active = profile["lastActiveAt"]
    if streak > 0 and last_active:
        today = datetime.utcnow().date()
        if last_active.date() != today:
            actions.append(
                {
                    "type": "maintain_streak",
                    "message": f"Complete a lesson today to maintain your {streak}-day streak!",
                    "priority": 2,
                    "link": "/dashboard",
                }
            )

    if risk and risk["riskLevel"] == "HIGH":
        actions.append(
            {
                "type": "review_risk",
                "message": "Review your at-risk assessment and take action",
                "priority": 3,
                "link": "/risk-assessment",
            }
        )

    actions.sort(key=lambda a: a["priority"])
    return actions
