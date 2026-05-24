import base64

from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import StreamingResponse

from app.models.schemas import (
    PodcastGenerateRequest,
    PodcastGenerateResponse,
    PodcastListResponse,
    PodcastListItem,
    PodcastDetailResponse,
    VALID_VOICES,
)
from app.services import podcast as podcast_service


router = APIRouter()


@router.post("/generate", response_model=PodcastGenerateResponse)
async def generate_podcast(request: PodcastGenerateRequest) -> PodcastGenerateResponse:
    duration = max(1, min(5, request.duration_minutes))

    if request.voice_host_a not in VALID_VOICES:
        raise HTTPException(status_code=422, detail=f"Invalid voice_host_a. Must be one of: {VALID_VOICES}")
    if request.voice_host_b not in VALID_VOICES:
        raise HTTPException(status_code=422, detail=f"Invalid voice_host_b. Must be one of: {VALID_VOICES}")

    try:
        result = await podcast_service.generate_podcast(
            topic=request.topic,
            voice_host_a=request.voice_host_a,
            voice_host_b=request.voice_host_b,
            language=request.language,
            duration_minutes=duration,
            course_id=request.course_id,
            lesson_id=request.lesson_id,
            user_id=request.user_id or "",
        )
        audio_bytes, _ = await podcast_service.get_podcast_audio(result["id"])
        audio_b64 = base64.b64encode(audio_bytes).decode() if audio_bytes else ""

        return PodcastGenerateResponse(
            id=result["id"],
            topic=result["topic"],
            transcript=result["transcript"],
            duration_seconds=result["duration_seconds"],
            voice_host_a=result["voice_host_a"],
            voice_host_b=result["voice_host_b"],
            language=result["language"],
            created_at=result["created_at"],
            audio_base64=audio_b64,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate podcast: {e}")


@router.get("", response_model=PodcastListResponse)
async def list_podcasts(user_id: str | None = Query(None)) -> PodcastListResponse:
    rows = await podcast_service.list_podcasts(user_id)
    return PodcastListResponse(
        podcasts=[PodcastListItem(**r) for r in rows]
    )


@router.get("/{podcast_id}", response_model=PodcastDetailResponse)
async def get_podcast(podcast_id: str) -> PodcastDetailResponse:
    result = await podcast_service.get_podcast(podcast_id)
    if not result:
        raise HTTPException(status_code=404, detail="Podcast not found")
    return PodcastDetailResponse(**result)


@router.get("/{podcast_id}/download")
async def download_podcast(podcast_id: str) -> StreamingResponse:
    audio_bytes, created_at = await podcast_service.get_podcast_audio(podcast_id)
    if not audio_bytes:
        raise HTTPException(status_code=404, detail="Podcast not found")
    return StreamingResponse(
        iter([audio_bytes]),
        media_type="audio/wav",
        headers={
            "Content-Disposition": f'attachment; filename="podcast-{podcast_id}.wav"',
        },
    )