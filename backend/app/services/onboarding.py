from __future__ import annotations

import json
import uuid
from datetime import datetime

from app.core.database import execute, fetch_all, fetch_one
from app.prompts.lms_prompts import ONBOARDING_ANSWER_PROMPT, ONBOARDING_QUESTION_PROMPT
from app.services.learning_path import generate_learning_path
from app.services.llm import Provider, generate_structured

TOTAL_QUESTIONS = 8
MIN_QUESTIONS = 5
DIFFICULTY_LEVELS = ["beginner", "intermediate", "advanced"]


def _parse_jsonb(val):
    if isinstance(val, str):
        return json.loads(val)
    return val


# ─── Start ────────────────────────────────────────────────────────────────────


async def start_onboarding(user_id: str, course_id: str | None = None) -> dict:
    profile = await fetch_one(
        'SELECT * FROM user_profile WHERE "userId" = $1',
        user_id,
    )
    if not profile:
        raise ValueError("User profile not found.")

    if course_id:
        course = await fetch_one(
            "SELECT * FROM course WHERE id = $1 AND status = 'PUBLISHED'",
            course_id,
        )
    else:
        course = await fetch_one(
            "SELECT * FROM course WHERE status = 'PUBLISHED' ORDER BY \"createdAt\" DESC LIMIT 1",
        )
    if not course:
        raise ValueError("No course found.")

    first_module = await fetch_one(
        'SELECT * FROM module WHERE "courseId" = $1 ORDER BY "order" LIMIT 1',
        course["id"],
    )
    module_id = first_module["id"] if first_module else None

    background = profile["background"] or "Not specified"
    goals_str = ", ".join(profile["goals"]) if profile["goals"] else "Not specified"

    prompt = ONBOARDING_QUESTION_PROMPT.format(
        background=background,
        goals=goals_str,
        course_title=course["title"],
        question_number=1,
        total_questions=TOTAL_QUESTIONS,
        difficulty="beginner",
    )

    try:
        question_data = await generate_structured(prompt, provider=Provider.GROQ)
    except Exception:
        question_data = {
            "question": f"What is a key concept in {course['title']}?",
            "options": [
                "A) Understanding data structures",
                "B) Ignoring data quality",
                "C) Avoiding algorithms",
                "D) Skipping fundamentals",
            ],
            "correct_index": 0,
            "topic": course["title"].lower().replace(" ", "_"),
            "difficulty": "beginner",
            "explanation": "This helps assess your starting knowledge level.",
        }

    assessment_id = str(uuid.uuid4())
    now = datetime.utcnow()

    await execute(
        """INSERT INTO assessment (id, "userId", "moduleId", type, questions, responses, "createdAt")
           VALUES ($1, $2, $3, $4, $5::jsonb, '[]'::jsonb, $6)""",
        assessment_id,
        user_id,
        module_id,
        "ADAPTIVE_QUIZ",
        json.dumps([question_data]),
        now,
    )

    return {
        "assessment_id": assessment_id,
        "course_id": course["id"],
        "course_title": course["title"],
        "question": _fmt_question(question_data),
        "question_number": 1,
        "total_questions": TOTAL_QUESTIONS,
    }


# ─── Answer ───────────────────────────────────────────────────────────────────


async def answer_onboarding(
    assessment_id: str,
    user_id: str,
    question_index: int,
    selected_index: int,
) -> dict:
    assessment = await fetch_one(
        'SELECT * FROM assessment WHERE id = $1 AND "userId" = $2',
        assessment_id,
        user_id,
    )
    if not assessment:
        raise ValueError("Assessment not found.")

    questions = list(_parse_jsonb(assessment["questions"]))
    if question_index < 0 or question_index >= len(questions):
        raise ValueError(f"Invalid question index {question_index}.")

    current = questions[question_index]
    correct = int(selected_index) == int(current["correct_index"])

    responses_raw = (
        list(_parse_jsonb(assessment["responses"])) if assessment["responses"] else []
    )
    responses_raw.append(
        {
            "question_index": question_index,
            "selected_index": selected_index,
            "correct": correct,
            "difficulty": current["difficulty"],
        }
    )

    answered_count = len(responses_raw)
    correct_count = sum(1 for r in responses_raw if r["correct"])

    is_complete = answered_count >= TOTAL_QUESTIONS or (
        answered_count >= MIN_QUESTIONS and answered_count >= correct_count + 2
    )

    module_row = await fetch_one(
        'SELECT "courseId" FROM module WHERE id = $1', assessment["moduleId"]
    )
    course_id = module_row["courseId"] if module_row else None

    if is_complete:
        score = (correct_count / answered_count) * 100 if answered_count else 0

        await execute(
            """UPDATE assessment
               SET responses = $1::jsonb, score = $2
               WHERE id = $3""",
            json.dumps(responses_raw),
            round(score, 1),
            assessment_id,
        )

        path_generated = False
        if course_id and user_id:
            try:
                await generate_learning_path(user_id, course_id)
                path_generated = True
            except Exception:
                path_generated = await _generate_learning_path(user_id, course_id)

        await execute(
            'UPDATE user_profile SET onboarded = true, "updatedAt" = $1 WHERE "userId" = $2',
            datetime.utcnow(),
            user_id,
        )

        return {
            "question": None,
            "correct": correct,
            "explanation": current["explanation"],
            "is_complete": True,
            "question_number": answered_count,
            "total_questions": TOTAL_QUESTIONS,
            "path_generated": path_generated,
        }

    new_difficulty = _next_difficulty(current["difficulty"], responses_raw)
    prev_topics = [q.get("topic", "") for q in questions]
    topics_covered = ", ".join(set(prev_topics)) or "general"

    selected_option_text = (
        current["options"][selected_index]
        if selected_index < len(current["options"])
        else "Unknown"
    )
    correct_option_text = current["options"][int(current["correct_index"])]

    prompt = ONBOARDING_ANSWER_PROMPT.format(
        background="Atomlearn student",
        course_title="the selected course",
        question_number=question_index + 1,
        question_text=current["question"],
        selected_option=selected_option_text,
        correct_option=correct_option_text,
        correct_count=correct_count,
        answered_count=answered_count,
        current_difficulty=current["difficulty"],
        topics_covered=topics_covered,
    )

    try:
        result = await generate_structured(prompt, provider=Provider.GROQ)
        next_q = result.get("next_question", {})
        explanation = result.get("explanation", current["explanation"])
    except Exception:
        next_q = _fallback_question(new_difficulty, covered=prev_topics)
        explanation = current["explanation"]

    if not next_q.get("question"):
        next_q = _fallback_question(new_difficulty, covered=prev_topics)

    next_q["difficulty"] = new_difficulty
    questions.append(next_q)

    await execute(
        """UPDATE assessment
           SET questions = $1::jsonb, responses = $2::jsonb
           WHERE id = $3""",
        json.dumps(questions),
        json.dumps(responses_raw),
        assessment_id,
    )

    return {
        "question": _fmt_question(next_q),
        "correct": correct,
        "explanation": explanation,
        "is_complete": False,
        "question_number": answered_count,
        "total_questions": TOTAL_QUESTIONS,
        "path_generated": False,
    }


# ─── Helpers ──────────────────────────────────────────────────────────────────


def _fmt_question(q: dict) -> dict:
    return {
        "question": q.get("question", ""),
        "options": q.get("options", []),
        "correct_index": int(q.get("correct_index", 0)),
        "topic": q.get("topic", ""),
        "difficulty": q.get("difficulty", "beginner"),
        "explanation": q.get("explanation", ""),
    }


def _next_difficulty(current: str, responses: list[dict]) -> str:
    recent = responses[-3:]
    last_few = [r for r in recent if not r.get("correct", False)]
    if len(last_few) >= 2:
        idx = max(0, DIFFICULTY_LEVELS.index(current) - 1)
        return DIFFICULTY_LEVELS[idx]
    last_correct = [r for r in recent if r.get("correct", False)]
    if len(last_correct) >= 2:
        idx = min(len(DIFFICULTY_LEVELS) - 1, DIFFICULTY_LEVELS.index(current) + 1)
        return DIFFICULTY_LEVELS[idx]
    return current


def _fallback_question(difficulty: str, covered: list[str] | None = None) -> dict:
    topics = [
        "python_basics",
        "data_structures",
        "algorithms",
        "ai_concepts",
        "data_analysis",
    ]
    used = set(covered or [])
    topic = next((t for t in topics if t not in used), topics[-1])
    return {
        "question": f"Explain the purpose of {topic.replace('_', ' ')} in data science.",
        "options": [
            "A) It is a core concept for data-driven problem solving",
            "B) It is unrelated to data analysis",
            "C) It only applies to web development",
            "D) It is used exclusively for gaming",
        ],
        "correct_index": 0,
        "topic": topic,
        "difficulty": difficulty,
        "explanation": f"Understanding {topic.replace('_', ' ')} is fundamental to data science.",
    }


async def _generate_learning_path(user_id: str, course_id: str | None) -> bool:
    if not course_id:
        course = await fetch_one(
            "SELECT id FROM course WHERE status = 'PUBLISHED' ORDER BY \"createdAt\" DESC LIMIT 1",
        )
        if not course:
            return False
        course_id = course["id"]

    modules = await fetch_all(
        'SELECT id FROM module WHERE "courseId" = $1 ORDER BY "order" ASC',
        course_id,
    )
    if not modules:
        return False

    module_ids = [m["id"] for m in modules]
    now = datetime.utcnow()

    existing = await fetch_one(
        'SELECT id FROM learning_path WHERE "userId" = $1 AND "courseId" = $2',
        user_id,
        course_id,
    )
    if existing:
        await execute(
            """UPDATE learning_path
               SET "moduleOrder" = $1::jsonb, "updatedAt" = $2
               WHERE id = $3""",
            json.dumps(module_ids),
            now,
            existing["id"],
        )
    else:
        lpid = str(uuid.uuid4())
        await execute(
            """INSERT INTO learning_path (id, "userId", "courseId", "moduleOrder", recommendations, "generatedPath", "createdAt", "updatedAt")
               VALUES ($1, $2, $3, $4::jsonb, '{}'::jsonb, '{}'::jsonb, $5, $5)""",
            lpid,
            user_id,
            course_id,
            json.dumps(module_ids),
            now,
        )

    return True
