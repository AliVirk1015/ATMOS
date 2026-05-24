from app.core.database import execute, fetch_one


async def get_profile(user_id: str) -> dict | None:
    row = await fetch_one(
        'SELECT * FROM user_profile WHERE "userId" = $1', user_id,
    )
    if not row:
        return None
    return {
        "id": row["id"],
        "userId": row["userId"],
        "role": row["role"],
        "background": row.get("background"),
        "goals": row.get("goals") or [],
        "preferredLanguage": row.get("preferredLanguage") or "en",
        "learningStyle": row.get("learningStyle"),
        "xp": row.get("xp") or 0,
        "level": row.get("level") or 1,
        "streakDays": row.get("streakDays") or 0,
        "lastActiveAt": row["lastActiveAt"],
        "onboarded": row.get("onboarded") or False,
        "createdAt": row["createdAt"],
        "updatedAt": row["updatedAt"],
    }


async def update_profile(user_id: str, data: dict) -> dict | None:
    existing = await fetch_one(
        'SELECT * FROM user_profile WHERE "userId" = $1', user_id,
    )
    if not existing:
        return None

    fields = []
    values = []
    idx = 1

    for key in ("background", "goals", "preferredLanguage", "learningStyle", "onboarded"):
        if key in data and data[key] is not None:
            fields.append(f'"{key}" = ${idx}')
            values.append(data[key])
            idx += 1

    if not fields:
        return await get_profile(user_id)

    fields.append(f'"updatedAt" = NOW()')
    sql = f'UPDATE user_profile SET {", ".join(fields)} WHERE "userId" = ${idx} RETURNING *'
    values.append(user_id)

    row = await fetch_one(sql, *values)
    if not row:
        return None

    return {
        "id": row["id"],
        "userId": row["userId"],
        "role": row["role"],
        "background": row.get("background"),
        "goals": row.get("goals") or [],
        "preferredLanguage": row.get("preferredLanguage") or "en",
        "learningStyle": row.get("learningStyle"),
        "xp": row.get("xp") or 0,
        "level": row.get("level") or 1,
        "streakDays": row.get("streakDays") or 0,
        "lastActiveAt": row["lastActiveAt"],
        "onboarded": row.get("onboarded") or False,
        "createdAt": row["createdAt"],
        "updatedAt": row["updatedAt"],
    }
