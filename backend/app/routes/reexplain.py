import json
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional

from app.services.llm import Provider, generate_safe

router = APIRouter()

class ReexplainRequest(BaseModel):
    chunkContent: str
    style: str
    userId: Optional[str] = None
    lessonTitle: Optional[str] = None

class ReexplainResponse(BaseModel):
    content: str

REEXPLAIN_PROMPT = """You are an AI tutor adapting lesson content for a student.
The student wants this specific lesson chunk re-explained using the following style: {style}.
The lesson title is: {lesson_title}

Original chunk:
{chunk_content}

Rewrite the chunk in the requested style. Ensure it is accurate, educational, and formatting uses markdown. Do not include any meta-commentary, just return the rewritten chunk content.
"""

@router.post("", response_model=ReexplainResponse)
async def reexplain_chunk(req: ReexplainRequest) -> ReexplainResponse:
    prompt = REEXPLAIN_PROMPT.format(
        style=req.style,
        lesson_title=req.lessonTitle or "Unknown",
        chunk_content=req.chunkContent
    )

    try:
        raw_response = await generate_safe(prompt, json_mode=False, providers=[Provider.GROQ])
        return ReexplainResponse(content=raw_response.strip())
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
