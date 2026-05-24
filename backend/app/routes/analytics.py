from fastapi import APIRouter, HTTPException

from app.models.schemas import InstructorAnalyticsResponse, StudentSummary, InstructorInsightItem
from app.services.analytics import get_instructor_analytics

router = APIRouter()


@router.get("/instructor", response_model=InstructorAnalyticsResponse)
async def get_instructor_analytics_route(courseId: str) -> InstructorAnalyticsResponse:
    data = await get_instructor_analytics(courseId)
    if data is None:
        raise HTTPException(status_code=404, detail="Course not found")

    students = [StudentSummary(**s) for s in data["students"]]
    insights = [InstructorInsightItem(**i) for i in data["insights"]]

    return InstructorAnalyticsResponse(
        courseId=data["courseId"],
        totalStudents=data["totalStudents"],
        avgProgress=data["avgProgress"],
        completionRate=data["completionRate"],
        atRiskCount=data["atRiskCount"],
        students=students,
        insights=insights,
    )