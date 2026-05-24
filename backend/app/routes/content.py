import json
import logging

from fastapi import APIRouter, HTTPException

from app.core.database import fetch_one, fetch_all
from app.models.schemas import (
    QuizGenerationResponse,
    QuizQuestion,
    FlashcardGenerationResponse,
    Flashcard,
    ExerciseGenerationResponse,
    Exercise,
)
from app.prompts.system_prompts import QUIZ_PROMPT, FLASHCARD_PROMPT, EXERCISE_PROMPT
from app.services.llm import Provider, generate_safe
from app.services.adaptive_quiz import build_target_topics, infer_topics_from_lessons, tier_topics
from app.services.topic_mastery import get_topic_mastery
from app.services.content_cache import get_cached, set_cached

logger = logging.getLogger(__name__)

router = APIRouter()


@router.post("/generate-quiz", response_model=QuizGenerationResponse)
async def generate_quiz(moduleId: str, userId: str | None = None) -> QuizGenerationResponse:
    # Check cache first
    cache_id = f"{moduleId}:{userId or 'anon'}"
    cached = get_cached("quiz", cache_id)
    if cached:
        logger.info("Serving quiz from cache for module %s", moduleId)
        return QuizGenerationResponse(questions=[QuizQuestion(**q) for q in cached["questions"]])

    module = await fetch_one("SELECT * FROM module WHERE id = $1", moduleId)
    if not module:
        raise HTTPException(status_code=404, detail="Module not found")

    lessons = await fetch_all(
        'SELECT content, title FROM lesson WHERE "moduleId" = $1 AND content IS NOT NULL',
        moduleId,
    )

    lesson_content = "\n\n".join(l["content"] for l in lessons)
    if not lesson_content:
        raise HTTPException(status_code=400, detail="Module has no lesson content")

    weak_topics: list[str] = []
    medium_topics: list[str] = []
    strong_topics: list[str] = []
    if userId:
        mastery_rows = await get_topic_mastery(userId, moduleId)
        tiers = tier_topics(mastery_rows)
        weak_topics = tiers["weak"]
        medium_topics = tiers["medium"]
        strong_topics = tiers["strong"]

    if not (weak_topics or medium_topics or strong_topics):
        inferred = infer_topics_from_lessons(lessons, module["title"])
        medium_topics = inferred

    targets = build_target_topics(weak_topics, medium_topics, strong_topics, total_questions=5)
    weak_topics = [t["topic"] for t in targets if t["difficulty"] == "easy"]
    medium_topics = [t["topic"] for t in targets if t["difficulty"] == "medium"]
    strong_topics = [t["topic"] for t in targets if t["difficulty"] == "hard"]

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
    questions = [QuizQuestion(**q) for q in data["questions"]]
    for q in questions:
        if q.difficulty not in {"easy", "medium", "hard"}:
            raise HTTPException(status_code=422, detail="Invalid difficulty value")
        if not q.topic:
            raise HTTPException(status_code=422, detail="Missing topic")

    # Persist to cache
    set_cached("quiz", cache_id, {"questions": [q.model_dump() for q in questions]})

    return QuizGenerationResponse(questions=questions)


@router.post("/generate-flashcards", response_model=FlashcardGenerationResponse)
async def generate_flashcards(lessonId: str) -> FlashcardGenerationResponse:
    # Check cache first
    cached = get_cached("flashcards", lessonId)
    if cached:
        logger.info("Serving flashcards from cache for lesson %s", lessonId)
        return FlashcardGenerationResponse(flashcards=[Flashcard(**f) for f in cached["flashcards"]])

    lesson = await fetch_one(
        "SELECT title, content FROM lesson WHERE id = $1",
        lessonId,
    )
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found")
    if not lesson["content"]:
        raise HTTPException(status_code=400, detail="Lesson has no content")

    prompt = FLASHCARD_PROMPT.format(
        lesson_title=lesson["title"],
        lesson_content=lesson["content"],
    )

    raw = await generate_safe(prompt, json_mode=True, providers=[Provider.GROQ])
    data = json.loads(raw)
    flashcards = [Flashcard(**f) for f in data["flashcards"]]

    # Persist to cache
    set_cached("flashcards", lessonId, {"flashcards": [f.model_dump() for f in flashcards]})

    return FlashcardGenerationResponse(flashcards=flashcards)


@router.post("/generate-exercises", response_model=ExerciseGenerationResponse)
async def generate_exercises(lessonId: str) -> ExerciseGenerationResponse:
    # Check cache first
    cached = get_cached("exercises", lessonId)
    if cached:
        logger.info("Serving exercises from cache for lesson %s", lessonId)
        return ExerciseGenerationResponse(exercises=[Exercise(**e) for e in cached["exercises"]])

    lesson = await fetch_one(
        "SELECT title, content FROM lesson WHERE id = $1",
        lessonId,
    )
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found")
    if not lesson["content"]:
        raise HTTPException(status_code=400, detail="Lesson has no content")

    prompt = EXERCISE_PROMPT.format(
        lesson_title=lesson["title"],
        lesson_content=lesson["content"],
    )

    raw = await generate_safe(prompt, json_mode=True, providers=[Provider.GROQ])
    data = json.loads(raw)
    exercises = [Exercise(**e) for e in data["exercises"]]

    # Persist to cache
    set_cached("exercises", lessonId, {"exercises": [e.model_dump() for e in exercises]})

    return ExerciseGenerationResponse(exercises=exercises)
