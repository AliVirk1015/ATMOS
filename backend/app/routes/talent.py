from fastapi import APIRouter, Query

from app.models.schemas import (
    TalentDetectionResponse,
    TalentSpotResult,
    TalentFactor,
)
from app.services.talent import detect_talent_for_course, get_talent_for_course

router = APIRouter()


@router.get("/detect", response_model=TalentDetectionResponse)
async def detect_talent(courseId: str = Query(...)):
    results = await detect_talent_for_course(courseId)
    talents = [
        TalentSpotResult(
            userId=r["userId"],
            name=r["name"],
            email=r["email"],
            talentLevel=r["talentLevel"],
            compositeScore=r["compositeScore"],
            confidence=r["confidence"],
            factors=[TalentFactor(**f) for f in r["factors"]],
            recommendation=r["recommendation"],
        )
        for r in results
    ]
    return TalentDetectionResponse(talents=talents)


@router.get("/", response_model=TalentDetectionResponse)
async def get_talent(courseId: str = Query(...)):
    results = await get_talent_for_course(courseId)
    talents = [
        TalentSpotResult(
            userId=r["userId"],
            name=r["name"],
            email=r["email"],
            talentLevel=r["talentLevel"],
            compositeScore=r["compositeScore"],
            confidence=r["confidence"],
            factors=[TalentFactor(**f) for f in r["factors"]],
            recommendation=r["recommendation"],
        )
        for r in results
    ]
    return TalentDetectionResponse(talents=talents)
