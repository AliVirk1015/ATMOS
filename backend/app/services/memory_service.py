from app.core.database import fetch_one, fetch_all
from app.prompts.memory_templates import (
    SOUL_DEFAULT,
    PERSONALITY_DEFAULT,
    PROGRESS_DEFAULT,
    CONTEXT_DEFAULT,
)


async def get_profile(user_id: str) -> dict | None:
    row = await fetch_one(
        'SELECT * FROM user_profile WHERE "userId" = $1', user_id,
    )
    if not row:
        return None
    return {
        "background": row.get("background") or "Not yet specified.",
        "goals": row.get("goals") or [],
        "learningStyle": row.get("learningStyle") or "Not yet determined.",
        "preferredLanguage": row.get("preferredLanguage") or "en",
    }


async def get_enrollments(user_id: str) -> list[dict]:
    rows = await fetch_all(
        """
        SELECT e.*, c.title as course_title
        FROM enrollment e
        JOIN course c ON c.id = e."courseId"
        WHERE e."userId" = $1
        """,
        user_id,
    )
    return [dict(r) for r in rows] if rows else []


async def get_progress_summary(user_id: str) -> list[dict]:
    rows = await fetch_all(
        """
        SELECT p.*, l.title as lesson_title, l."moduleId", m.title as module_title, m."courseId"
        FROM progress p
        JOIN lesson l ON l.id = p."lessonId"
        JOIN module m ON m.id = l."moduleId"
        WHERE p."userId" = $1
        ORDER BY p."updatedAt" DESC
        LIMIT 20
        """,
        user_id,
    )
    return [dict(r) for r in rows] if rows else []


async def get_topic_mastery(user_id: str) -> list[dict]:
    rows = await fetch_all(
        """
        SELECT tm.*, m.title as module_title
        FROM topic_mastery tm
        JOIN module m ON m.id = tm."moduleId"
        WHERE tm."userId" = $1
        ORDER BY tm.mastery_score ASC
        """,
        user_id,
    )
    return [dict(r) for r in rows] if rows else []


async def get_recent_messages(user_id: str, limit: int = 10) -> list[dict]:
    rows = await fetch_all(
        """
        SELECT cm.*, c.title as course_title
        FROM chat_message cm
        LEFT JOIN course c ON c.id = cm."courseId"
        WHERE cm."userId" = $1
        ORDER BY cm."createdAt" DESC
        LIMIT $2
        """,
        user_id,
        limit,
    )
    result = [dict(r) for r in rows] if rows else []
    result.reverse()
    return result


def _render_personality(profile: dict | None) -> str:
    if not profile:
        return PERSONALITY_DEFAULT

    background = profile.get("background", "Not yet specified.")
    goals_list = profile.get("goals", [])
    goals_str = ", ".join(goals_list) if goals_list else "Not yet specified."
    learning_style = profile.get("learningStyle", "Not yet determined.")
    lang = profile.get("preferredLanguage", "en")

    return f"""# Personality — Learner Profile

## Background
{background}

## Learning Goals
{goals_str}

## Learning Style
{learning_style}

## Preferred Language
{lang}
"""


def _render_progress(
    enrollments: list[dict],
    progress_rows: list[dict],
    topic_mastery: list[dict],
) -> str:
    if not enrollments:
        return PROGRESS_DEFAULT

    current_module = None
    current_course = None
    total_lessons = 0
    completed = 0

    for e in enrollments:
        e_rows = [p for p in progress_rows if p.get("courseId") == e.get("courseId")]
        total = len(e_rows)
        done = sum(1 for p in e_rows if p.get("status") == "COMPLETED")
        total_lessons += total
        completed += done

        if e.get("status") == "ACTIVE":
            current_course = e.get("course_title", current_course)
            current_module = e.get("currentModuleId")

    overall_stats = f"Total lessons: {total_lessons}, Completed: {completed}, In-progress: {total_lessons - completed}"

    strong_topics = [
        f"- **{t['topic']}** ({t['module_title']}): {round(t['mastery_score'] * 100)}% mastery"
        for t in topic_mastery
        if t.get("mastery_score", 0) > 0.7
    ]
    strong_str = "\n".join(strong_topics) if strong_topics else "None identified yet."

    growing_topics = [
        f"- **{t['topic']}** ({t['module_title']}): {round(t['mastery_score'] * 100)}% mastery"
        for t in topic_mastery
        if 0.3 < t.get("mastery_score", 0) <= 0.7
    ]
    growing_str = "\n".join(growing_topics) if growing_topics else "None identified yet."

    needs_attention = [
        f"- **{t['topic']}** ({t['module_title']}): {round(t['mastery_score'] * 100)}% mastery"
        for t in topic_mastery
        if t.get("mastery_score", 0) <= 0.3 and t.get("attempts_count", 0) > 0
    ]
    needs_str = "\n".join(needs_attention) if needs_attention else "None identified yet."

    current_focus = f"Currently active in {current_course or 'no course'}"
    if current_module:
        mod_rows = [p for p in progress_rows if p.get("moduleId") == current_module]
        mod_title = mod_rows[0].get("module_title", "unknown module") if mod_rows else current_module
        current_focus += f" — module: {mod_title}"

    return f"""# Progress — Learning Journey

## Overall Stats
{overall_stats}

## Current Focus
{current_focus}

## Strong Topics (mastery > 70%)
{strong_str}

## Growing Topics (30-70% mastery)
{growing_str}

## Needs Attention (mastery < 30%)
{needs_str}
"""


def _render_context(recent_messages: list[dict]) -> str:
    if not recent_messages:
        return CONTEXT_DEFAULT

    lines = []
    for msg in recent_messages[-10:]:
        role = msg.get("role", "ASSISTANT").lower()
        content = msg.get("content", "").replace("\n", " ")[:200]
        if len(msg.get("content", "")) > 200:
            content += "..."
        course = msg.get("course_title", "")
        course_hint = f" [{course}]" if course else ""
        lines.append(f"**{role.upper()}**{course_hint}: {content}")

    return f"""# Context — Recent Conversation

Recent exchanges (newest last):

{chr(10).join(lines)}
"""


async def build_memory_context(user_id: str) -> dict[str, str]:
    profile = await get_profile(user_id)
    enrollments = await get_enrollments(user_id)
    progress_rows = await get_progress_summary(user_id)
    topic_mastery = await get_topic_mastery(user_id)
    recent_messages = await get_recent_messages(user_id, limit=10)

    return {
        "soul": SOUL_DEFAULT,
        "personality": _render_personality(profile),
        "progress": _render_progress(enrollments, progress_rows, topic_mastery),
        "context": _render_context(recent_messages),
    }


async def build_memory_context_str(user_id: str) -> str:
    ctx = await build_memory_context(user_id)
    return (
        f"{ctx['soul']}\n\n---\n\n"
        f"{ctx['personality']}\n\n---\n\n"
        f"{ctx['progress']}\n\n---\n\n"
        f"{ctx['context']}"
    )