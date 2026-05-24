from fastapi import APIRouter, HTTPException, Query

from app.models.schemas import (
    GamificationProfileResponse,
    ClaimBadgeRequest,
    ClaimBadgeResponse,
    BadgeResponse,
)
from app.services.gamification import (
    get_gamification_profile,
    claim_badge,
)


router = APIRouter()


@router.get("/profile", response_model=GamificationProfileResponse)
async def gamification_profile(userId: str = Query(...)):
    data = await get_gamification_profile(userId)
    if not data:
        raise HTTPException(status_code=404, detail="User profile not found")

    badges = [
        BadgeResponse(
            id=b["id"],
            userId=b["userId"],
            type=b["type"],
            name=b["name"],
            description=b["description"],
            icon=b["icon"],
            xpReward=b["xpReward"],
            earnedAt=b["earnedAt"],
        )
        for b in data["badges"]
    ]

    return GamificationProfileResponse(
        xp=data["xp"],
        level=data["level"],
        nextLevelXp=data["nextLevelXp"],
        badges=badges,
        streakDays=data["streakDays"],
        lastActiveAt=data["lastActiveAt"],
    )


@router.post("/claim-badge", response_model=ClaimBadgeResponse)
async def claim_badge_route(request: ClaimBadgeRequest, userId: str = Query(...)):
    badge = await claim_badge(userId, request.type)
    if not badge:
        raise HTTPException(status_code=400, detail="Badge not found or already claimed")

    return ClaimBadgeResponse(
        badge=BadgeResponse(
            id=badge["id"],
            userId=badge["userId"],
            type=badge["type"],
            name=badge["name"],
            description=badge["description"],
            icon=badge["icon"],
            xpReward=badge["xpReward"],
            earnedAt=badge["earnedAt"],
        )
    )