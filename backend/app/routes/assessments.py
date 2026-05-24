from fastapi import APIRouter, HTTPException

from app.services.assessments import submit_assessment

router = APIRouter()


@router.post("/submit")
async def assessment_submit(body: dict):
    required = ["userId", "moduleId", "type", "questions", "responses", "score"]
    for field in required:
        if field not in body:
            raise HTTPException(status_code=400, detail=f"Missing field: {field}")

    result = await submit_assessment(
        user_id=body["userId"],
        module_id=body["moduleId"],
        type_=body["type"],
        questions=body["questions"],
        responses=body["responses"],
        score=body["score"],
    )
    return result
