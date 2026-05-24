from app.core.database import get_asyncpg_pool
from app.prompts.system_prompts import TUTOR_PROMPT, HERMES_INTRO
from app.services.embeddings import generate_embedding, embedding_to_pgvector
from app.services.llm import Provider, generate_safe
from app.services.memory_service import build_memory_context_str


async def rag_search(
    query: str,
    course_id: str | None = None,
    lesson_id: str | None = None,
    top_k: int = 5,
) -> list[dict]:
    embedding = await generate_embedding(query)
    vec = embedding_to_pgvector(embedding)

    pool = await get_asyncpg_pool()
    async with pool.acquire() as conn:
        rows = await conn.fetch(
            """
            SELECT
                lc.content,
                lc."chunkIndex",
                lc."lessonId",
                l.title AS lesson_title,
                m.title AS module_title,
                lc.embedding <=> $1::vector AS distance
            FROM lesson_chunk lc
            JOIN lesson l ON l.id = lc."lessonId"
            JOIN module m ON m.id = l."moduleId"
            WHERE lc.embedding IS NOT NULL
              AND ($2::text IS NULL OR l.id = $2)
              AND ($3::text IS NULL OR m."courseId" = $3)
            ORDER BY distance
            LIMIT $4
            """,
            vec,
            lesson_id,
            course_id,
            top_k,
        )
        return [
            {
                "content": r["content"],
                "chunkIndex": r["chunkIndex"],
                "lessonId": r["lessonId"],
                "lessonTitle": r["lesson_title"],
                "moduleTitle": r["module_title"],
                "distance": r["distance"],
            }
            for r in rows
        ]


async def rag_pipeline(
    query: str,
    course_id: str | None = None,
    lesson_id: str | None = None,
    last_exchange: str | None = None,
    user_id: str | None = None,
) -> dict:
    sources = await rag_search(
        query=query,
        course_id=course_id,
        lesson_id=lesson_id,
        top_k=5,
    )

    context = "\n\n".join(
        f"[{s['moduleTitle']} \u2192 {s['lessonTitle']}] {s['content']}"
        for s in sources
    )

    memory_context = ""
    if user_id:
        try:
            memory_context = await build_memory_context_str(user_id)
        except Exception:
            memory_context = ""

    formatted = TUTOR_PROMPT.format(
        memory=memory_context,
        query=query,
        context=context or "No specific lesson content found for this query.",
        last_exchange=last_exchange or "No previous conversation.",
    )

    system_instruction = HERMES_INTRO + (
        "\n\nUse the memory above to personalize your response. "
        "Reference specific lessons and modules from the retrieved context."
    )

    response = await generate_safe(formatted, system=system_instruction, provider=Provider.GROQ)

    return {
        "response": response,
        "sources": [
            {
                "lessonTitle": s["lessonTitle"],
                "moduleTitle": s["moduleTitle"],
                "content": s["content"][:200],
                "distance": round(s["distance"], 4),
            }
            for s in sources
        ],
    }
