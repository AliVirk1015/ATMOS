"""
One-shot script: seeds ALL missing data and warms the cache for the AI Bootcamp
demo walkthrough. Handles lessons, enrollment, concept mastery, and LLM content.

Run from backend/:
    uv run python -m app.seed.cache_walkthrough
"""

import asyncio
import json
import logging
import random
import time
import uuid
from datetime import datetime, timedelta

from app.core.database import connect_db, disconnect_db, execute, fetch_all, fetch_one
from app.services.content_cache import get_cached, set_cached
from app.services.llm import Provider, generate_safe
from app.prompts.system_prompts import QUIZ_PROMPT, FLASHCARD_PROMPT, EXERCISE_PROMPT
from app.services.adaptive_quiz import infer_topics_from_lessons, build_target_topics

logging.basicConfig(level=logging.INFO, format="%(asctime)s  %(message)s")
log = logging.getLogger(__name__)

USER_EMAIL = "hasanfaisalt@gmail.com"
COURSE_ID = "course-ai-bootcamp"

# ── AI Bootcamp lesson definitions (from seed.ts) ────────────────────────
MODULES_LESSONS = {
    "mod-ai-1": ["What is Artificial Intelligence?", "History & Evolution of AI",
                 "Types of Machine Learning", "The AI Development Lifecycle",
                 "AI Ethics & Responsible AI", "Module 1 Quiz"],
    "mod-ai-2": ["Python Setup & Environment", "NumPy Fundamentals",
                 "Data Manipulation with Pandas", "Data Visualization with Matplotlib",
                 "Scientific Computing with SciPy", "Module 2 Quiz"],
    "mod-ai-3": ["Linear Algebra for ML", "Calculus Essentials",
                 "Probability Theory", "Statistical Inference",
                 "Information Theory Basics", "Module 3 Quiz"],
    "mod-ai-4": ["Linear Regression", "Logistic Regression",
                 "Decision Trees & Random Forests", "Support Vector Machines",
                 "Ensemble Methods", "Module 4 Quiz"],
    "mod-ai-5": ["K-Means Clustering", "Hierarchical Clustering",
                 "Principal Component Analysis", "t-SNE Visualization",
                 "Anomaly Detection Techniques", "Module 5 Quiz"],
    "mod-ai-6": ["Neural Network Fundamentals", "Convolutional Neural Networks",
                 "Recurrent Neural Networks", "Transformers & Attention",
                 "TensorFlow & PyTorch", "Module 6 Quiz"],
    "mod-ai-7": ["Text Preprocessing", "Word Embeddings",
                 "Sequence Models", "Attention Mechanisms",
                 "Large Language Models", "Module 7 Quiz"],
    "mod-ai-8": ["Image Processing Basics", "Object Detection",
                 "Image Segmentation", "Generative Adversarial Networks",
                 "Vision Transformers", "Module 8 Quiz"],
    "mod-ai-9": ["Model Export & Serialization", "Building ML APIs",
                 "Docker for ML", "CI/CD for ML Pipelines",
                 "Cloud Deployment (AWS/GCP/Azure)", "Module 9 Quiz"],
}

MASTERY_MAP = {
    "python_basics": 0.95, "numpy": 0.88, "pandas": 0.82,
    "data_visualization": 0.78, "statistics": 0.90, "probability": 0.72,
    "linear_algebra": 0.65, "eda": 0.70, "feature_engineering": 0.55,
    "linear_regression": 0.60, "logistic_regression": 0.45,
    "decision_trees": 0.40, "random_forest": 0.30, "ensemble_methods": 0.15,
    "neural_networks": 0.35, "cnn": 0.85, "vision_transformers": 0.10,
    "rnn": 0.20, "attention": 0.05,
    "transformers": 0.0, "llms": 0.0, "nlp_pipeline": 0.0, "mlops": 0.0,
}


# ─────────────────────────────────────────────────────────────────────────
async def ensure_lessons() -> int:
    """Insert all AI Bootcamp lessons if missing."""
    now = datetime.utcnow()
    existing = {r["id"] for r in await fetch_all("SELECT id FROM lesson")}
    count = 0
    for mid, titles in MODULES_LESSONS.items():
        for i, title in enumerate(titles):
            lid = f"less-{mid.replace('mod-', '')}-{i+1}"
            if lid in existing:
                continue
            ctype = "QUIZ" if i == len(titles) - 1 else "VIDEO"
            content = f"Content for {title} — Detailed educational material covering key concepts, examples, and exercises."
            await execute(
                '''INSERT INTO lesson (id, title, "moduleId", "contentType", duration, "order", content, "updatedAt")
                   VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
                   ON CONFLICT (id) DO NOTHING''',
                lid, title, mid, ctype, 15 + i * 3, i + 1, content, now,
            )
            count += 1
    return count


async def ensure_enrollment(user_id: str) -> None:
    """Make sure the user is enrolled in AI Bootcamp."""
    row = await fetch_one(
        'SELECT id FROM enrollment WHERE "userId" = $1 AND "courseId" = $2',
        user_id, COURSE_ID,
    )
    if row:
        log.info("  ✓ Already enrolled")
        return
    now = datetime.utcnow()
    await execute(
        '''INSERT INTO enrollment (id, "userId", "courseId", status, "updatedAt")
           VALUES ($1, $2, $3, 'ACTIVE', $4)
           ON CONFLICT ("userId", "courseId") DO NOTHING''',
        str(uuid.uuid4()), user_id, COURSE_ID, now,
    )
    log.info("  ✅ Enrolled in AI Bootcamp")


async def seed_mastery(user_id: str) -> int:
    """Seed varied concept mastery for the knowledge graph."""
    concepts = await fetch_all(
        'SELECT id, slug FROM concept WHERE "courseId" = $1', COURSE_ID,
    )
    if not concepts:
        log.warning("  No concepts found — run seed_concepts.py first")
        return 0

    await execute('DELETE FROM student_concept_mastery WHERE "userId" = $1', user_id)
    now = datetime.utcnow()
    count = 0
    for c in concepts:
        mastery = MASTERY_MAP.get(c["slug"], 0.0)
        if mastery <= 0:
            continue
        attempts = max(1, int(mastery * 12))
        correct = int(attempts * mastery)
        last_tested = now - timedelta(days=random.randint(1, 14))
        await execute(
            '''INSERT INTO student_concept_mastery
                   (id, "userId", "conceptId", mastery, attempts, correct, "lastTestedAt", "updatedAt")
               VALUES ($1, $2, $3, $4, $5, $6, $7, $7)''',
            str(uuid.uuid4()), user_id, c["id"],
            mastery, attempts, correct, last_tested,
        )
        count += 1
    return count


# ── Cache warmup ─────────────────────────────────────────────────────────
MAX_FLASH = 6
MAX_EX = 3
MAX_QUIZ = 3


async def warmup_flashcards(lessons: list[dict]) -> int:
    cached = 0
    for lesson in lessons[:MAX_FLASH]:
        lid, title, content = lesson["id"], lesson["title"], lesson["content"]
        if get_cached("flashcards", lid):
            log.info("  ✓ %s", title)
            cached += 1
            continue
        if not content:
            continue
        log.info("  ⏳ %s …", title)
        t = time.time()
        try:
            raw = await generate_safe(
                FLASHCARD_PROMPT.format(lesson_title=title, lesson_content=content),
                json_mode=True, providers=[Provider.GROQ, Provider.GEMINI],
            )
            cards = json.loads(raw).get("flashcards", [])
            if cards:
                set_cached("flashcards", lid, {"flashcards": cards})
                cached += 1
                log.info("  ✅ %d cards (%.1fs)", len(cards), time.time() - t)
        except Exception as e:
            log.error("  ❌ %s: %s", title, e)
    return cached


async def warmup_exercises(lessons: list[dict]) -> int:
    cached = 0
    for lesson in lessons[:MAX_EX]:
        lid, title, content = lesson["id"], lesson["title"], lesson["content"]
        if get_cached("exercises", lid):
            log.info("  ✓ %s", title)
            cached += 1
            continue
        if not content:
            continue
        log.info("  ⏳ %s …", title)
        t = time.time()
        try:
            raw = await generate_safe(
                EXERCISE_PROMPT.format(lesson_title=title, lesson_content=content),
                json_mode=True, providers=[Provider.GROQ, Provider.GEMINI],
            )
            exs = json.loads(raw).get("exercises", [])
            if exs:
                set_cached("exercises", lid, {"exercises": exs})
                cached += 1
                log.info("  ✅ %d exercises (%.1fs)", len(exs), time.time() - t)
        except Exception as e:
            log.error("  ❌ %s: %s", title, e)
    return cached


async def warmup_quizzes(modules: list[dict], user_id: str) -> int:
    cached = 0
    for mod in modules[:MAX_QUIZ]:
        mid = mod["id"]
        for cache_id in [f"{mid}:anon", f"{mid}:{user_id}"]:
            if get_cached("quiz", cache_id):
                log.info("  ✓ %s (%s)", mod["title"], cache_id.split(":")[-1])
                cached += 1
                continue

            lessons = await fetch_all(
                'SELECT content, title FROM lesson WHERE "moduleId" = $1 AND content IS NOT NULL', mid,
            )
            content = "\n\n".join(l["content"] for l in lessons)
            if not content:
                log.warning("  ⚠ No content for %s", mod["title"])
                continue

            inferred = infer_topics_from_lessons(lessons, mod["title"])
            targets = build_target_topics([], inferred, [], total_questions=5)
            weak = [t["topic"] for t in targets if t["difficulty"] == "easy"]
            medium = [t["topic"] for t in targets if t["difficulty"] == "medium"]
            strong = [t["topic"] for t in targets if t["difficulty"] == "hard"]

            log.info("  ⏳ %s …", mod["title"])
            t = time.time()
            try:
                raw = await generate_safe(
                    QUIZ_PROMPT.format(
                        module_title=mod["title"],
                        module_description=mod["description"] or "",
                        lesson_content=content,
                        weak_topics=weak or [""],
                        medium_topics=medium or [""],
                        strong_topics=strong or [""],
                    ),
                    json_mode=True, providers=[Provider.GROQ, Provider.GEMINI],
                )
                qs = json.loads(raw).get("questions", [])
                if qs:
                    set_cached("quiz", cache_id, {"questions": qs})
                    cached += 1
                    log.info("  ✅ %d questions (%.1fs)", len(qs), time.time() - t)
            except Exception as e:
                log.error("  ❌ %s: %s", mod["title"], e)
    return cached


# ─────────────────────────────────────────────────────────────────────────
async def main():
    await connect_db()

    log.info("=" * 60)
    log.info("🔥  AI BOOTCAMP WALKTHROUGH — FULL SETUP + CACHE WARMUP")
    log.info("=" * 60)

    # 1. Find user
    user = await fetch_one('SELECT id, name FROM "user" WHERE email = $1', USER_EMAIL)
    if not user:
        log.error("❌ User %s not found!", USER_EMAIL)
        await disconnect_db()
        return
    uid = user["id"]
    log.info("\n👤 User: %s (id: %s)", user["name"], uid)

    # 2. Ensure lessons exist
    log.info("\n📖 Ensuring lesson data …")
    n = await ensure_lessons()
    log.info("  Inserted %d new lessons", n)

    # 3. Ensure enrollment
    log.info("\n🎓 Ensuring enrollment …")
    await ensure_enrollment(uid)

    # 4. Seed concept mastery
    log.info("\n🧠 Seeding knowledge-map mastery …")
    m = await seed_mastery(uid)
    log.info("  Seeded %d concept mastery records", m)

    # Verify knowledge map
    from app.services.knowledge_graph import get_knowledge_map
    km = await get_knowledge_map(uid, COURSE_ID)
    log.info("  → Knowledge map: %d nodes, %d edges, %.0f%% overall mastery",
             len(km["nodes"]), len(km["edges"]), km["stats"]["overallMastery"] * 100)

    # 5. Gather lessons for cache warmup
    all_lessons = await fetch_all(
        '''SELECT l.id, l.title, l.content FROM lesson l
           JOIN module m ON m.id = l."moduleId"
           WHERE m."courseId" = $1 AND l.content IS NOT NULL
           ORDER BY m."order", l."order"''',
        COURSE_ID,
    )
    modules = await fetch_all(
        'SELECT id, title, description FROM module WHERE "courseId" = $1 ORDER BY "order"',
        COURSE_ID,
    )
    log.info("\n📚 Available: %d lessons, %d modules", len(all_lessons), len(modules))

    # 6. Warm caches
    log.info("\n🃏 Caching FLASHCARDS …")
    fc = await warmup_flashcards(all_lessons)

    log.info("\n💪 Caching EXERCISES …")
    ec = await warmup_exercises(all_lessons)

    log.info("\n📝 Caching QUIZZES …")
    qc = await warmup_quizzes(modules, uid)

    # Summary
    log.info("\n" + "=" * 60)
    log.info("✅  ALL DONE — WALKTHROUGH IS CACHED")
    log.info("    Flashcards: %d sets", fc)
    log.info("    Exercises:  %d sets", ec)
    log.info("    Quizzes:    %d sets", qc)
    log.info("=" * 60)
    log.info("\n🚀 UI Flow:")
    log.info("   1. Sign in as %s", USER_EMAIL)
    log.info("   2. /student → Dashboard (enrolled in AI Bootcamp)")
    log.info("   3. /student/knowledge-map → Interactive concept graph")
    log.info("   4. /student/content → Pick lesson → Flashcards / Exercises (instant)")
    log.info("   5. /student/courses/course-ai-bootcamp/assessment?moduleId=mod-ai-1 → Quiz (instant)")

    await disconnect_db()


if __name__ == "__main__":
    asyncio.run(main())
