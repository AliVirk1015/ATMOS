from app.prompts.system_prompts import OUTCOME_PROMPT, TRANSLATE_PROMPT
from app.services.llm import Provider, generate_safe

_translation_cache: dict[str, str] = {}


async def translate_content(content: str, target_lang: str) -> str:
    cache_key = f"{target_lang}:{content[:100]}"
    if cache_key in _translation_cache:
        return _translation_cache[cache_key]

    lang_map = {"ur": "Urdu", "ar": "Arabic"}
    lang_name = lang_map.get(target_lang, target_lang.upper())

    prompt = TRANSLATE_PROMPT.format(
        target_lang=lang_name,
        content=content,
    )

    translated = await generate_safe(prompt, provider=Provider.GROQ)
    translated = translated.strip()

    if len(_translation_cache) < 500:
        _translation_cache[cache_key] = translated

    return translated


async def generate_outcome_narrative() -> str:
    from app.core.database import fetch_one, fetch_val

    total_enrollments = await fetch_val("SELECT COUNT(*) FROM enrollment") or 0

    total_completions = (
        await fetch_val("SELECT COUNT(*) FROM enrollment WHERE status = 'COMPLETED'")
        or 0
    )

    completion_rate = (
        total_completions / total_enrollments * 100 if total_enrollments > 0 else 0
    )

    active_users = (
        await fetch_val(
            """
        SELECT COUNT(DISTINCT "userId") FROM progress
        WHERE "createdAt" > NOW() - INTERVAL '30 days'
        """
        )
        or 0
    )

    total_courses = (
        await fetch_val("SELECT COUNT(*) FROM course WHERE status = 'PUBLISHED'") or 0
    )

    avg_result = await fetch_one(
        """
        SELECT
            COUNT(CASE WHEN p.status = 'COMPLETED' THEN 1 END)::float / NULLIF(COUNT(*), 0) * 100 AS avg_progress
        FROM enrollment e
        LEFT JOIN "user_profile" up ON up."userId" = e."userId"
        LEFT JOIN progress p ON p."userId" = e."userId"
        """
    )
    avg_progress = (
        round(avg_result["avg_progress"], 1)
        if avg_result and avg_result["avg_progress"]
        else 0.0
    )

    prompt = OUTCOME_PROMPT.format(
        total_enrollments=total_enrollments,
        total_completions=total_completions,
        completion_rate=round(completion_rate, 1),
        active_users=active_users,
        total_courses=total_courses,
        avg_progress=round(avg_progress, 1),
    )

    narrative = await generate_safe(prompt, provider=Provider.GROQ)
    return narrative.strip()
