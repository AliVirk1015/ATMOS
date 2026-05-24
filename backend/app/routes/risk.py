from fastapi import APIRouter, HTTPException, Query

from app.models.schemas import (
    RiskPredictResponse,
    RiskDetailResponse,
    RiskAssessmentResponse,
    RiskFactor,
    UserBrief,
)
from app.services.risk import predict_risk_for_course, get_risk_details


router = APIRouter()


@router.get("/predict", response_model=RiskPredictResponse)
async def predict_risk(courseId: str = Query(...)):
    results = await predict_risk_for_course(courseId)

    risk_assessments = []
    for r in results:
        user_data = r.pop("user", None)
        factors = [RiskFactor(**f) for f in r["factors"]]
        risk_assessments.append(
            RiskAssessmentResponse(
                id=r["id"],
                userId=r["userId"],
                riskLevel=r["riskLevel"],
                confidence=r["confidence"],
                factors=factors,
                methodology=r["methodology"],
                recommendation=r["recommendation"],
                assessedAt=r["assessedAt"],
                user=UserBrief(**user_data) if user_data else None,
            )
        )

    return RiskPredictResponse(riskAssessments=risk_assessments)


@router.get("/details/{userId}", response_model=RiskDetailResponse)
async def risk_details(userId: str):
    data = await get_risk_details(userId)
    if not data:
        raise HTTPException(status_code=404, detail="Risk assessment not found")

    user_data = data.pop("user")
    history_data = data.pop("history", [])
    class_average = data.pop("classAverage", {})

    factors = [RiskFactor(**f) for f in data["factors"]]

    return RiskDetailResponse(
        id=data["id"],
        userId=data["userId"],
        riskLevel=data["riskLevel"],
        confidence=data["confidence"],
        factors=factors,
        methodology=data["methodology"],
        recommendation=data["recommendation"],
        assessedAt=data["assessedAt"],
        user=UserBrief(**user_data) if user_data else None,
        classAverage=class_average,
        history=[
            RiskAssessmentResponse(
                id=h["id"],
                userId=h["userId"],
                riskLevel=h["riskLevel"],
                confidence=h["confidence"],
                factors=[RiskFactor(**f) for f in h["factors"]],
                methodology=h["methodology"],
                recommendation=h["recommendation"],
                assessedAt=h["assessedAt"],
                user=None,
            )
            for h in history_data
        ],
    )