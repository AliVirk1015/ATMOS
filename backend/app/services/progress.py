from __future__ import annotations

import uuid
from datetime import datetime, timedelta

from app.core.database import execute, fetch_one, fetch_val


async def update_progress(
    user_id: str,
    lesson_id: str,
    status: str,
    time_spent_seconds: int | None = None,
    score: float | None = None,
) -> dict:
    lesson = await fetch_one('SELECT id FROM lesson WHERE id = $1', lesson_id)
    if not lesson:
        raise ValueError("Lesson not found.")

    profile = await fetch_one(
        'SELECT * FROM user_profile WHERE "userId" = $1', user_id,
    )
    if not profile:
        raise ValueError("User profile not found.")

    existing = await fetch_one(
        'SELECT id, status FROM progress WHERE "userId" = $1 AND "lessonId" = $2',
        user_id, lesson_id,
    )

    was_already_completed = existing is not None and existing["status"] == "COMPLETED"

    now = datetime.utcnow()
    if existing:
        progress_id = existing["id"]
    else:
        progress_id = str(uuid.uuid4())

    safe_time = time_spent_seconds if time_spent_seconds is not None else 0

    await execute(
        """INSERT INTO progress (id, "userId", "lessonId", status, "timeSpentSeconds", score, "createdAt", "updatedAt")
           VALUES ($1, $2, $3, $4, $5, $6, $7, $7)
           ON CONFLICT ("userId", "lessonId")
           DO UPDATE SET status = $4,
                         "timeSpentSeconds" = COALESCE(progress."timeSpentSeconds", 0) + $5,
                         score = COALESCE($6, progress.score),
                         "completedAt" = CASE
                           WHEN $4 = 'COMPLETED' AND progress.status != 'COMPLETED' THEN $7
                           ELSE progress."completedAt"
                         END,
                         "updatedAt" = $7""",
        progress_id, user_id, lesson_id, status, safe_time, score, now,
    )

    xp_awarded = 0
    badges_awarded = []

    if status == "COMPLETED" and not was_already_completed:
        xp_awarded = 10
        new_xp = (profile["xp"] or 0) + xp_awarded
        new_level = (new_xp // 100) + 1
        old_level = profile["level"] or 1

        last_active = profile["lastActiveAt"]
        today = now.date()
        if last_active:
            last_date = last_active.date()
            if last_date == today:
                new_streak = profile["streakDays"] or 0
            elif last_date == today - timedelta(days=1):
                new_streak = (profile["streakDays"] or 0) + 1
            else:
                new_streak = 1
        else:
            new_streak = 1

        badges_awarded = await _check_badges(
            user_id, new_xp, new_level, old_level, new_streak,
        )

        await execute(
            """UPDATE user_profile
               SET xp = $1, level = $2, "streakDays" = $3, "lastActiveAt" = $4
               WHERE "userId" = $5""",
            new_xp, new_level, new_streak, now, user_id,
        )

    else:
        new_xp = profile["xp"] or 0
        new_level = profile["level"] or 1
        new_streak = profile["streakDays"] or 0

        if status == "IN_PROGRESS" or status == "COMPLETED":
            await execute(
                'UPDATE user_profile SET "lastActiveAt" = $1 WHERE "userId" = $2',
                now, user_id,
            )

    return {
        "progress_id": progress_id,
        "lesson_id": lesson_id,
        "status": status,
        "xp": new_xp,
        "xp_awarded": xp_awarded,
        "level": new_level,
        "streak_days": new_streak,
        "badges_awarded": badges_awarded,
    }


async def _check_badges(
    user_id: str,
    new_xp: int,
    new_level: int,
    old_level: int,
    streak_days: int,
) -> list[dict]:
    awarded = []

    if new_xp >= 10 and new_xp - 10 < 10:
        b = await _award_badge(user_id, "first_lesson", "First Lesson", "Completed your first lesson!", "🎯")
        if b:
            awarded.append(b)

    completed_count = await fetch_val(
        'SELECT COUNT(*) FROM progress WHERE "userId" = $1 AND status = \'COMPLETED\'',
        user_id,
    )
    if completed_count == 10:
        b = await _award_badge(user_id, "ten_lessons", "Dedicated Learner", "Completed 10 lessons!", "📚")
        if b:
            awarded.append(b)

    if streak_days >= 7 and streak_days - 1 < 7:
        b = await _award_badge(user_id, "streak_7", "Week Warrior", "7-day learning streak!", "🔥")
        if b:
            awarded.append(b)
    elif streak_days >= 3 and streak_days - 1 < 3:
        b = await _award_badge(user_id, "streak_3", "Streak Starter", "3-day learning streak!", "📅")
        if b:
            awarded.append(b)

    if new_level >= 10 and old_level < 10:
        b = await _award_badge(user_id, "level_10", "Deca Scholar", "Reached level 10!", "💎")
        if b:
            awarded.append(b)
    elif new_level >= 5 and old_level < 5:
        b = await _award_badge(user_id, "level_5", "Rising Star", "Reached level 5!", "⭐")
        if b:
            awarded.append(b)

    return awarded


async def _award_badge(
    user_id: str, badge_type: str, name: str,
    description: str, icon: str,
) -> dict | None:
    existing = await fetch_one(
        'SELECT id FROM badge WHERE "userId" = $1 AND type = $2',
        user_id, badge_type,
    )
    if existing:
        return None

    badge_id = str(uuid.uuid4())
    now = datetime.utcnow()
    await execute(
        """INSERT INTO badge (id, "userId", type, name, description, icon, "earnedAt")
           VALUES ($1, $2, $3, $4, $5, $6, $7)""",
        badge_id, user_id, badge_type, name, description, icon, now,
    )
    return {
        "id": badge_id,
        "name": name,
        "type": badge_type,
        "description": description,
        "icon": icon,
        "xp_reward": 0,
    }
