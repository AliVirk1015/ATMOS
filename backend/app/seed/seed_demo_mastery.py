"""
Seed realistic concept mastery data for the demo student.

Creates varied mastery levels across all AI Bootcamp concepts
so the knowledge graph visualization looks rich and interesting
during the demo walkthrough.

Run from backend/:
    uv run python -m app.seed.seed_demo_mastery
"""

from __future__ import annotations

import asyncio
import random
import sys
import os
import uuid
from datetime import datetime, timedelta

sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from app.core.database import connect_db, disconnect_db, execute, fetch_all, fetch_one

DEMO_STUDENT_ID = "student-demo"
COURSE_ID = "course-ai-bootcamp"

# Map concept slugs to realistic mastery levels for a mid-progress student
MASTERY_MAP = {
    # Foundation — mastered
    "python_basics":       {"mastery": 0.95, "attempts": 12, "correct": 11},
    "numpy":               {"mastery": 0.88, "attempts": 8,  "correct": 7},
    "pandas":              {"mastery": 0.82, "attempts": 10, "correct": 8},
    "data_visualization":  {"mastery": 0.78, "attempts": 6,  "correct": 5},
    "statistics":          {"mastery": 0.90, "attempts": 9,  "correct": 8},
    "probability":         {"mastery": 0.72, "attempts": 7,  "correct": 5},
    "linear_algebra":      {"mastery": 0.65, "attempts": 8,  "correct": 5},

    # Applied — proficient
    "eda":                 {"mastery": 0.70, "attempts": 5,  "correct": 4},
    "feature_engineering": {"mastery": 0.55, "attempts": 4,  "correct": 2},

    # ML — learning
    "linear_regression":   {"mastery": 0.60, "attempts": 6,  "correct": 4},
    "logistic_regression": {"mastery": 0.45, "attempts": 5,  "correct": 2},
    "decision_trees":      {"mastery": 0.40, "attempts": 4,  "correct": 2},
    "random_forest":       {"mastery": 0.30, "attempts": 3,  "correct": 1},
    "ensemble_methods":    {"mastery": 0.15, "attempts": 2,  "correct": 0},

    # Deep Learning — early
    "neural_networks":     {"mastery": 0.35, "attempts": 4,  "correct": 1},
    "cnn":                 {"mastery": 0.85, "attempts": 5,  "correct": 4},
    "vision_transformers": {"mastery": 0.10, "attempts": 1,  "correct": 0},

    # NLP — not started / barely started
    "rnn":                 {"mastery": 0.20, "attempts": 2,  "correct": 0},
    "attention":           {"mastery": 0.05, "attempts": 1,  "correct": 0},
    "transformers":        {"mastery": 0.0,  "attempts": 0,  "correct": 0},
    "llms":                {"mastery": 0.0,  "attempts": 0,  "correct": 0},
    "nlp_pipeline":        {"mastery": 0.0,  "attempts": 0,  "correct": 0},
    "mlops":               {"mastery": 0.0,  "attempts": 0,  "correct": 0},
}


async def main():
    await connect_db()
    now = datetime.utcnow()
    print("🎯 Seeding demo student concept mastery for AI Bootcamp knowledge graph...\n")

    # ── 1. Ensure demo student user exists ───────────────────────────────
    student = await fetch_one('SELECT id FROM "user" WHERE id = $1', DEMO_STUDENT_ID)
    if not student:
        print("  Creating demo student user...")
        await execute(
            '''INSERT INTO "user" (id, name, email, "emailVerified", "createdAt", "updatedAt")
               VALUES ($1, $2, $3, true, $4, $4)
               ON CONFLICT (id) DO NOTHING''',
            DEMO_STUDENT_ID, "Demo Student", "student@atomcamp.com", now,
        )
    else:
        print("  ✓ Demo student user already exists")

    # ── 2. Ensure profile exists ─────────────────────────────────────────
    profile = await fetch_one('SELECT "userId" FROM user_profile WHERE "userId" = $1', DEMO_STUDENT_ID)
    if not profile:
        print("  Creating demo student profile...")
        await execute(
            '''INSERT INTO user_profile (id, "userId", role, background, goals, onboarded, xp, "updatedAt")
               VALUES ($1, $2, 'STUDENT', 'Demo student for testing', '{}', true, 1500, $3)
               ON CONFLICT ("userId") DO NOTHING''',
            str(uuid.uuid4()), DEMO_STUDENT_ID, now,
        )
    else:
        print("  ✓ Demo student profile already exists")

    # ── 3. Ensure enrollment exists ──────────────────────────────────────
    enrollment = await fetch_one(
        'SELECT id FROM enrollment WHERE "userId" = $1 AND "courseId" = $2',
        DEMO_STUDENT_ID, COURSE_ID,
    )
    if not enrollment:
        print("  Creating enrollment...")
        await execute(
            '''INSERT INTO enrollment (id, "userId", "courseId", status, "updatedAt")
               VALUES ($1, $2, $3, 'ACTIVE', $4)
               ON CONFLICT ("userId", "courseId") DO NOTHING''',
            str(uuid.uuid4()), DEMO_STUDENT_ID, COURSE_ID, now,
        )
    else:
        print("  ✓ Enrollment already exists")

    # ── 4. Get all concepts for AI Bootcamp ──────────────────────────────
    concepts = await fetch_all(
        'SELECT id, slug, name FROM concept WHERE "courseId" = $1',
        COURSE_ID,
    )
    if not concepts:
        print("❌ No concepts found for AI Bootcamp. Run seed_concepts.py first.")
        await disconnect_db()
        return

    print(f"  Found {len(concepts)} concepts\n")

    # ── 5. Clear + re-seed mastery data ──────────────────────────────────
    await execute(
        'DELETE FROM student_concept_mastery WHERE "userId" = $1',
        DEMO_STUDENT_ID,
    )

    seeded = 0
    for concept in concepts:
        slug = concept["slug"]
        data = MASTERY_MAP.get(slug, {"mastery": 0.0, "attempts": 0, "correct": 0})

        if data["attempts"] > 0:
            last_tested = now - timedelta(days=random.randint(1, 14))
            await execute(
                '''INSERT INTO student_concept_mastery
                       (id, "userId", "conceptId", mastery, attempts, correct, "lastTestedAt", "updatedAt")
                   VALUES ($1, $2, $3, $4, $5, $6, $7, $7)''',
                str(uuid.uuid4()), DEMO_STUDENT_ID, concept["id"],
                data["mastery"], data["attempts"], data["correct"], last_tested,
            )
            level = (
                "mastered" if data["mastery"] > 0.8 else
                "proficient" if data["mastery"] >= 0.5 else
                "learning" if data["mastery"] >= 0.1 else
                "not_started"
            )
            print(f"  ✅ {concept['name']:30s} → {level:12s} ({data['mastery']:.0%})")
            seeded += 1
        else:
            print(f"  ⬜ {concept['name']:30s} → not_started")

    print(f"\n✅ Seeded mastery for {seeded}/{len(concepts)} concepts")
    await disconnect_db()


if __name__ == "__main__":
    asyncio.run(main())
