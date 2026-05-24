from fastapi import APIRouter, HTTPException, Query

from app.models.schemas import OnboardingQuestion
from app.services.onboarding import answer_onboarding, start_onboarding

router = APIRouter()


@router.post("/start")
async def onboarding_start(
    userId: str = Query(...),
    courseId: str | None = Query(None),
):
    try:
        result = await start_onboarding(userId, courseId)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    return {
        "assessment_id": result["assessment_id"],
        "course_id": result["course_id"],
        "course_title": result["course_title"],
        "question": result["question"],
        "question_number": result["question_number"],
        "total_questions": result["total_questions"],
    }


@router.post("/answer")
async def onboarding_answer(
    assessmentId: str = Query(...),
    userId: str = Query(...),
    questionIndex: int = Query(...),
    selectedIndex: int = Query(...),
):
    try:
        result = await answer_onboarding(
            assessmentId, userId, questionIndex, selectedIndex,
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    return {
        "question": result.get("question"),
        "correct": result["correct"],
        "explanation": result["explanation"],
        "is_complete": result["is_complete"],
        "question_number": result["question_number"],
        "total_questions": result["total_questions"],
        "path_generated": result["path_generated"],
    }
