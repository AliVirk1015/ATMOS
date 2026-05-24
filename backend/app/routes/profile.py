from fastapi import APIRouter, HTTPException

from app.services.profile import get_profile, update_profile

router = APIRouter()


@router.get("/{user_id}")
async def profile_get(user_id: str):
    profile = await get_profile(user_id)
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    return profile


@router.put("/{user_id}")
async def profile_update(user_id: str, data: dict):
    profile = await update_profile(user_id, data)
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    return profile
