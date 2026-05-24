from google import genai
from google.genai import types

from app.core.config import settings

client = genai.Client(api_key=settings.gemini_api_key)
EMBEDDING_MODEL = "models/gemini-embedding-001"


async def generate_embedding(text: str) -> list[float]:
    result = client.models.embed_content(
        model=EMBEDDING_MODEL,
        contents=text,
        config=types.EmbedContentConfig(
            task_type="RETRIEVAL_QUERY",
            output_dimensionality=768,
        ),
    )
    return result.embeddings[0].values


def chunk_lesson_content(content: str, lesson_id: str) -> list[dict]:
    paragraphs = [p.strip() for p in content.split("\n\n") if p.strip()]
    return [
        {
            "lessonId": lesson_id,
            "content": para,
            "chunkIndex": idx,
        }
        for idx, para in enumerate(paragraphs)
    ]


def embedding_to_pgvector(embedding: list[float]) -> str:
    return "[" + ",".join(str(v) for v in embedding) + "]"
