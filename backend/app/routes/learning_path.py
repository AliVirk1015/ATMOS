from fastapi import APIRouter, HTTPException, Query

from app.models.schemas import (
    LearningPathGenerateRequest,
    LearningPathGenerateResponse,
    LearningPathGetResponse,
)
from app.services.learning_path import generate_learning_path, get_learning_paths

router = APIRouter()


@router.post("/generate", response_model=LearningPathGenerateResponse)
async def learning_path_generate(
    request: LearningPathGenerateRequest,
) -> LearningPathGenerateResponse:
    try:
        result = await generate_learning_path(request.user_id, request.course_id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    return LearningPathGenerateResponse(**result)


@router.get("/{user_id}", response_model=LearningPathGetResponse)
async def learning_path_get(
    user_id: str,
    course_id: str | None = Query(None, description="Filter to a specific course"),
) -> LearningPathGetResponse:
    try:
        result = await get_learning_paths(user_id, course_id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    return LearningPathGetResponse(paths=result)
