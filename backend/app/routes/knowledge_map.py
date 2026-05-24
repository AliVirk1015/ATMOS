from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.services.knowledge_graph import get_knowledge_map, get_concept_detail

router = APIRouter()

@router.get("/{user_id}/{course_id}")
async def fetch_knowledge_map(user_id: str, course_id: str):
    try:
        data = await get_knowledge_map(user_id, course_id)
        return data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{user_id}/concept/{concept_id}")
async def fetch_concept_detail(user_id: str, concept_id: str):
    try:
        data = await get_concept_detail(user_id, concept_id)
        if not data:
            raise HTTPException(status_code=404, detail="Concept not found")
        return data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
