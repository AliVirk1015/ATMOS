from fastapi import APIRouter, HTTPException

from app.models.schemas import InsightGenerateRequest, InsightGenerateResponse, InstructorInsightItem
from app.services.insights import generate_insights

router = APIRouter()


@router.post("/generate", response_model=InsightGenerateResponse)
async def generate_insights_route(request: InsightGenerateRequest) -> InsightGenerateResponse:
    insights = await generate_insights(request.courseId, request.instructorId)
    return InsightGenerateResponse(
        insights=[InstructorInsightItem(**i) for i in insights]
    )