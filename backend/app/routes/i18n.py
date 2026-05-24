from fastapi import APIRouter, HTTPException

from app.models.schemas import TranslateRequest, TranslateResponse
from app.services.translation import translate_content

router = APIRouter()


@router.post("/translate", response_model=TranslateResponse)
async def translate_content_route(request: TranslateRequest) -> TranslateResponse:
    if request.targetLang not in ("ur", "ar"):
        raise HTTPException(status_code=400, detail="targetLang must be 'ur' or 'ar'")

    translated = await translate_content(request.content, request.targetLang)
    return TranslateResponse(translatedContent=translated)