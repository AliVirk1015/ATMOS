from fastapi import APIRouter, HTTPException

from app.services.dashboard import get_student_dashboard

router = APIRouter()


@router.get("/student/{user_id}")
async def dashboard_student(user_id: str):
    try:
        return await get_student_dashboard(user_id)
    except ValueError as e:
        detail = str(e)
        status = 404 if "not found" in detail.lower() else 400
        raise HTTPException(status_code=status, detail=detail)
