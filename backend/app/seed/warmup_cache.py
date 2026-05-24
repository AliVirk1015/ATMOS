"""
Cache warmup script for the AI Bootcamp customer demo walkthrough.

Pre-generates all LLM-powered content (flashcards, exercises, quizzes)
for the AI Bootcamp course so the demo loads instantly.

Run from backend/:
    uv run python -m app.seed.warmup_cache
"""

from __future__ import annotations

import asyncio
import json
import logging
import sys
import os
import time

sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from app.core.database import connect_db, disconnect_db, fetch_all, fetch_one
from app.services.content_cache import get_cached, set_cached, clear_cache
from app.services.llm import Provider, generate_safe
from app.prompts.system_prompts import QUIZ_PROMPT, FLASHCARD_PROMPT, EXERCISE_PROMPT
from app.services.adaptive_quiz import infer_topics_from_lessons, build_target_topics

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
logger = logging.getLogger(__name__)

COURSE_ID = "course-ai-bootcamp"

# Limit to first N modules/lessons to keep warm-up manageable
MAX_MODULES_FOR_QUIZ = 3      # pre-gen quiz for first 3 modules
MAX_LESSONS_FOR_FLASH = 6     # pre-gen flashcards for first 6 lessons
MAX_LESSONS_FOR_EXERCISES = 3 # pre-gen exercises for first 3 lessons


async def warmup_flashcards(lessons: list[dict]) -> int:
    """Generate and cache flashcards for the given lessons."""
    count = 0
    for lesson in lessons[:MAX_LESSONS_FOR_FLASH]:
        lid = lesson["id"]
        if get_cached("flashcards", lid):
            logger.info("  ✓ Flashcards already cached: %s", lesson["title"])
            count += 1
            continue

        if not lesson.get("content"):
            logger.warning("  ⚠ No content for lesson %s, skipping flashcards", lesson["title"])
            continue

        logger.info("  ⏳ Generating flashcards: %s ...", lesson["title"])
        start = time.time()
        try:
            prompt = FLASHCARD_PROMPT.format(
                lesson_title=lesson["title"],
                lesson_content=lesson["content"],
            )
            raw = await generate_safe(prompt, json_mode=True, providers=[Provider.GROQ])
            data = json.loads(raw)
            flashcards = data.get("flashcards", [])
            if flashcards:
                set_cached("flashcards", lid, {"flashcards": flashcards})
                count += 1
                logger.info("  ✅ Cached %d flashcards (%.1fs)", len(flashcards), time.time() - start)
            else:
                logger.warning("  ⚠ Empty flashcards response for %s", lesson["title"])
        except Exception as e:
            logger.error("  ❌ Failed flashcards for %s: %s", lesson["title"], e)

    return count


async def warmup_exercises(lessons: list[dict]) -> int:
    """Generate and cache exercises for the given lessons."""
    count = 0
    for lesson in lessons[:MAX_LESSONS_FOR_EXERCISES]:
        lid = lesson["id"]
        if get_cached("exercises", lid):
            logger.info("  ✓ Exercises already cached: %s", lesson["title"])
            count += 1
            continue

        if not lesson.get("content"):
            logger.warning("  ⚠ No content for lesson %s, skipping exercises", lesson["title"])
            continue

        logger.info("  ⏳ Generating exercises: %s ...", lesson["title"])
        start = time.time()
        try:
            prompt = EXERCISE_PROMPT.format(
                lesson_title=lesson["title"],
                lesson_content=lesson["content"],
            )
            raw = await generate_safe(prompt, json_mode=True, providers=[Provider.GROQ])
            data = json.loads(raw)
            exercises = data.get("exercises", [])
            if exercises:
                set_cached("exercises", lid, {"exercises": exercises})
                count += 1
                logger.info("  ✅ Cached %d exercises (%.1fs)", len(exercises), time.time() - start)
            else:
                logger.warning("  ⚠ Empty exercises response for %s", lesson["title"])
        except Exception as e:
            logger.error("  ❌ Failed exercises for %s: %s", lesson["title"], e)

    return count


async def warmup_quizzes(modules: list[dict]) -> int:
    """Generate and cache quizzes for the given modules."""
    count = 0
    for module in modules[:MAX_MODULES_FOR_QUIZ]:
        mid = module["id"]
        cache_id = f"{mid}:anon"
        if get_cached("quiz", cache_id):
            logger.info("  ✓ Quiz already cached: %s", module["title"])
            count += 1
            continue

        lessons = await fetch_all(
            'SELECT content, title FROM lesson WHERE "moduleId" = $1 AND content IS NOT NULL',
            mid,
        )
        lesson_content = "\n\n".join(l["content"] for l in lessons)
        if not lesson_content:
            logger.warning("  ⚠ No lesson content for module %s, skipping quiz", module["title"])
            continue

        inferred = infer_topics_from_lessons(lessons, module["title"])
        targets = build_target_topics([], inferred, [], total_questions=5)
        weak_topics = [t["topic"] for t in targets if t["difficulty"] == "easy"]
        medium_topics = [t["topic"] for t in targets if t["difficulty"] == "medium"]
        strong_topics = [t["topic"] for t in targets if t["difficulty"] == "hard"]

        logger.info("  ⏳ Generating quiz: %s ...", module["title"])
        start = time.time()
        try:
            prompt = QUIZ_PROMPT.format(
                module_title=module["title"],
                module_description=module["description"] or "",
                lesson_content=lesson_content,
                weak_topics=weak_topics or [""],
                medium_topics=medium_topics or [""],
                strong_topics=strong_topics or [""],
            )
            raw = await generate_safe(prompt, json_mode=True, providers=[Provider.GROQ])
            data = json.loads(raw)
            questions = data.get("questions", [])
            if questions:
                set_cached("quiz", cache_id, {"questions": questions})
                count += 1
                logger.info("  ✅ Cached %d quiz questions (%.1fs)", len(questions), time.time() - start)
            else:
                logger.warning("  ⚠ Empty quiz response for %s", module["title"])
        except Exception as e:
            logger.error("  ❌ Failed quiz for %s: %s", module["title"], e)

    return count


async def main():
    await connect_db()

    logger.info("=" * 60)
    logger.info("🔥 WARMING UP CACHE FOR AI BOOTCAMP DEMO WALKTHROUGH")
    logger.info("=" * 60)

    # 1. Get AI Bootcamp modules
    modules = await fetch_all(
        'SELECT id, title, description, "order" FROM module WHERE "courseId" = $1 ORDER BY "order"',
        COURSE_ID,
    )
    logger.info("\n📚 Found %d modules in AI Bootcamp", len(modules))

    # 2. Get all lessons for these modules
    all_lessons = []
    for mod in modules:
        lessons = await fetch_all(
            'SELECT id, title, content, "contentType", duration FROM lesson WHERE "moduleId" = $1 ORDER BY "order"',
            mod["id"],
        )
        all_lessons.extend(lessons)
    logger.info("📖 Found %d total lessons\n", len(all_lessons))

    # 3. Warm up flashcards
    logger.info("🃏 Warming up FLASHCARDS (first %d lessons)...", MAX_LESSONS_FOR_FLASH)
    flash_count = await warmup_flashcards(all_lessons)
    logger.info("   → %d/%d flashcard sets cached\n", flash_count, min(len(all_lessons), MAX_LESSONS_FOR_FLASH))

    # 4. Warm up exercises
    logger.info("💪 Warming up EXERCISES (first %d lessons)...", MAX_LESSONS_FOR_EXERCISES)
    ex_count = await warmup_exercises(all_lessons)
    logger.info("   → %d/%d exercise sets cached\n", ex_count, min(len(all_lessons), MAX_LESSONS_FOR_EXERCISES))

    # 5. Warm up quizzes
    logger.info("📝 Warming up QUIZZES (first %d modules)...", MAX_MODULES_FOR_QUIZ)
    quiz_count = await warmup_quizzes(modules)
    logger.info("   → %d/%d quiz sets cached\n", quiz_count, min(len(modules), MAX_MODULES_FOR_QUIZ))

    # Summary
    logger.info("=" * 60)
    logger.info("✅ CACHE WARMUP COMPLETE")
    logger.info("   Flashcard sets: %d", flash_count)
    logger.info("   Exercise sets:  %d", ex_count)
    logger.info("   Quiz sets:      %d", quiz_count)
    logger.info("=" * 60)

    await disconnect_db()


if __name__ == "__main__":
    asyncio.run(main())
