import json
from fastapi import APIRouter, HTTPException

from app.core.database import fetch_one, fetch_all

router = APIRouter()

@router.get("/{lessonId}")
async def get_dynamic_lesson(lessonId: str, userId: str | None = None):
    # Fetch the lesson
    lesson = await fetch_one("SELECT * FROM lesson WHERE id = $1", lessonId)
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found")

    # Fetch concepts related to this module
    concepts = await fetch_all("SELECT * FROM concept WHERE \"moduleId\" = $1", lesson["moduleId"])
    
    tier = "INTERMEDIATE"
    mastery_score = 0.5
    
    if userId and concepts:
        concept_ids = [c["id"] for c in concepts]
        placeholders = ", ".join(f"${i+2}" for i in range(len(concept_ids)))
        mastery_records = await fetch_all(
            f"SELECT mastery FROM student_concept_mastery WHERE \"userId\" = $1 AND \"conceptId\" IN ({placeholders})",
            userId, *concept_ids
        )
        if mastery_records:
            total = sum(m["mastery"] for m in mastery_records)
            mastery_score = total / len(mastery_records)
            
            if mastery_score < 0.4:
                tier = "BEGINNER"
            elif mastery_score > 0.7:
                tier = "ADVANCED"
            else:
                tier = "INTERMEDIATE"

    # Fetch lesson chunks for this tier
    chunks = await fetch_all(
        "SELECT * FROM lesson_chunk WHERE \"lessonId\" = $1 AND \"difficultyTier\"::text = $2 ORDER BY \"chunkIndex\" ASC",
        lessonId, tier
    )
    
    # Fallback to intermediate if no chunks for this tier
    if not chunks and tier != "INTERMEDIATE":
        chunks = await fetch_all(
            "SELECT * FROM lesson_chunk WHERE \"lessonId\" = $1 AND \"difficultyTier\"::text = 'INTERMEDIATE' ORDER BY \"chunkIndex\" ASC",
            lessonId
        )

    return {
        "lesson": lesson,
        "chunks": chunks,
        "appliedTier": tier,
        "heuristicScore": mastery_score
    }
