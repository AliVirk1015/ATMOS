from fastapi import APIRouter, HTTPException, BackgroundTasks

from app.core.database import execute
from app.models.schemas import TutorRequest, TutorResponse, TutorMemoryResponse, SourceRef
from app.services.rag import rag_pipeline
from app.services.memory_service import build_memory_context

router = APIRouter()


@router.post("/chat", response_model=TutorResponse)
async def tutor_chat(request: TutorRequest, background_tasks: BackgroundTasks) -> TutorResponse:
    if not request.message.strip():
        raise HTTPException(status_code=422, detail="Message cannot be empty")

    last_exchange = None
    if request.lastExchange:
        last_exchange = (
            f"Student: {request.lastExchange.userMessage}\n"
            f"Tutor: {request.lastExchange.assistantResponse}"
        )

    result = await rag_pipeline(
        query=request.message,
        course_id=request.courseId,
        lesson_id=request.lessonId,
        last_exchange=last_exchange,
        user_id=request.userId,
    )

    if request.userId:
        import json as _json
        await execute(
            """INSERT INTO chat_message (id, "userId", role, content, "lessonContext", "courseId", "createdAt")
               VALUES (gen_random_uuid()::text, $1, 'USER', $2, $3, $4, NOW())""",
            request.userId, request.message, request.lessonId, request.courseId,
        )
        await execute(
            """INSERT INTO chat_message (id, "userId", role, content, "lessonContext", "courseId", sources, "createdAt")
               VALUES (gen_random_uuid()::text, $1, 'ASSISTANT', $2, $3, $4, $5::jsonb, NOW())""",
            request.userId, result["response"], request.lessonId, request.courseId,
            _json.dumps(result["sources"]),
        )

    return TutorResponse(
        response=result["response"],
        sources=[SourceRef(**s) for s in result["sources"]],
    )


@router.get("/memory/{user_id}", response_model=TutorMemoryResponse)
async def get_tutor_memory(user_id: str) -> TutorMemoryResponse:
    ctx = await build_memory_context(user_id)
    return TutorMemoryResponse(
        soul=ctx["soul"],
        personality=ctx["personality"],
        progress=ctx["progress"],
        context=ctx["context"],
    )
