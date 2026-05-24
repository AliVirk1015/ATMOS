from datetime import datetime, timezone

from app.core.database import fetch_one, fetch_val, execute, fetch_all

LEVEL_THRESHOLDS = [0, 100, 300, 600, 1000]

XP_REWARDS = {
    "complete_lesson": 10,
    "complete_module": 50,
    "perfect_quiz": 25,
    "seven_day_streak": 100,
}

BADGE_DEFINITIONS = {
    "first_lesson": {
        "name": "First Steps",
        "description": "Complete your first lesson",
        "icon": "🎓",
        "xpReward": 0,
    },
    "module_master": {
        "name": "Module Master",
        "description": "Complete a module",
        "icon": "📚",
        "xpReward": 0,
    },
    "quiz_ace": {
        "name": "Quiz Ace",
        "description": "Score 100% on a quiz",
        "icon": "🏆",
        "xpReward": 0,
    },
    "streak_warrior": {
        "name": "Streak Warrior",
        "description": "Maintain a 7-day streak",
        "icon": "🔥",
        "xpReward": 0,
    },
    "fast_learner": {
        "name": "Fast Learner",
        "description": "Complete 5 lessons in one day",
        "icon": "⚡",
        "xpReward": 0,
    },
    "course_champion": {
        "name": "Course Champion",
        "description": "Complete an entire course",
        "icon": "🏅",
        "xpReward": 0,
    },
}


def calculate_level(xp: int) -> int:
    for i in range(len(LEVEL_THRESHOLDS) - 1, -1, -1):
        if xp >= LEVEL_THRESHOLDS[i]:
            return i + 1
    return 1


def next_level_xp(level: int) -> int:
    if level >= len(LEVEL_THRESHOLDS):
        return LEVEL_THRESHOLDS[-1]
    return LEVEL_THRESHOLDS[level]


async def get_gamification_profile(user_id: str) -> dict | None:
    profile = await fetch_one(
        """
        SELECT up.xp, up."streakDays", up."lastActiveAt"
        FROM user_profile up
        WHERE up."userId" = $1
        """,
        user_id,
    )

    if not profile:
        return None

    xp = profile["xp"] or 0
    level = calculate_level(xp)
    next_xp = next_level_xp(level)

    badge_rows = await fetch_all(
        'SELECT id, "userId", type, name, description, icon, "xpReward", "earnedAt" '
        'FROM badge WHERE "userId" = $1 ORDER BY "earnedAt" DESC',
        user_id,
    )

    badges = []
    if badge_rows:
        for r in badge_rows:
            b = dict(r)
            if b.get("earnedAt") and b["earnedAt"].tzinfo is None:
                b["earnedAt"] = b["earnedAt"].replace(tzinfo=timezone.utc)
            badges.append(b)

    return {
        "xp": xp,
        "level": level,
        "nextLevelXp": next_xp,
        "badges": badges,
        "streakDays": profile["streakDays"] or 0,
        "lastActiveAt": profile["lastActiveAt"].replace(tzinfo=timezone.utc) if profile["lastActiveAt"] else None,
    }


async def claim_badge(user_id: str, badge_type: str) -> dict | None:
    if badge_type not in BADGE_DEFINITIONS:
        return None

    existing = await fetch_val(
        'SELECT 1 FROM badge WHERE "userId" = $1 AND type = $2',
        user_id, badge_type,
    )
    if existing:
        return None

    definition = BADGE_DEFINITIONS[badge_type]
    now = datetime.utcnow()

    badge_id = await fetch_val(
        """
        INSERT INTO badge ("userId", type, name, description, icon, "xpReward", "earnedAt")
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING id
        """,
        user_id, badge_type, definition["name"], definition["description"],
        definition["icon"], definition["xpReward"], now,
    )

    return {
        "id": badge_id,
        "userId": user_id,
        "type": badge_type,
        "name": definition["name"],
        "description": definition["description"],
        "icon": definition["icon"],
        "xpReward": definition["xpReward"],
        "earnedAt": now,
    }


async def award_xp(user_id: str, action: str) -> dict | None:
    xp_reward = XP_REWARDS.get(action)
    if xp_reward is None:
        return None

    current_xp = await fetch_val(
        'SELECT xp FROM user_profile WHERE "userId" = $1',
        user_id,
    )
    if current_xp is None:
        return None

    new_xp = current_xp + xp_reward
    new_level = calculate_level(new_xp)

    await execute(
        'UPDATE user_profile SET xp = $1, level = $2 WHERE "userId" = $3',
        new_xp, new_level, user_id,
    )

    return {
        "xp": new_xp,
        "level": new_level,
        "xpAwarded": xp_reward,
        "action": action,
    }


async def check_and_claim_auto_badges(user_id: str) -> list[dict]:
    earned = []

    completed_count = await fetch_val(
        'SELECT COUNT(*) FROM progress WHERE "userId" = $1 AND status = $2',
        user_id, "COMPLETED",
    ) or 0

    if completed_count >= 1:
        badge = await claim_badge(user_id, "first_lesson")
        if badge:
            earned.append(badge)

    streak_days = await fetch_val(
        'SELECT "streakDays" FROM user_profile WHERE "userId" = $1',
        user_id,
    ) or 0

    if streak_days >= 7:
        badge = await claim_badge(user_id, "streak_warrior")
        if badge:
            earned.append(badge)

    return earned