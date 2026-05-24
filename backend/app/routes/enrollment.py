from fastapi import APIRouter, HTTPException, Query

from app.services.enrollment import enroll_user

router = APIRouter()


@router.post("/{course_id}")
async def enroll(
    course_id: str,
    userId: str = Query(...),
):
    try:
        result = await enroll_user(userId, course_id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    return {"enrollment": {"id": result["id"]}}
