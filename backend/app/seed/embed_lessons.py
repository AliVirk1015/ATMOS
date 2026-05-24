import asyncio
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.core.database import connect_db, disconnect_db, fetch_all, execute
from app.services.embeddings import generate_embedding, chunk_lesson_content, embedding_to_pgvector


async def embed_all_lessons():
    await connect_db()
    try:
        lessons = await fetch_all(
            'SELECT id, title, content FROM lesson WHERE content IS NOT NULL'
        )
        print(f"Found {len(lessons)} lessons with content")

        for lesson in lessons:
            chunks = chunk_lesson_content(lesson["content"], lesson["id"])
            print(f"  {lesson['title']}: {len(chunks)} chunks")

            await execute(
                'DELETE FROM lesson_chunk WHERE "lessonId" = $1',
                lesson["id"],
            )

            for chunk in chunks:
                embedding = await generate_embedding(chunk["content"])
                vec = embedding_to_pgvector(embedding)
                await execute(
                    """INSERT INTO lesson_chunk (id, "lessonId", content, "chunkIndex", embedding)
                       VALUES ($1, $2, $3, $4, $5::vector)""",
                    f"{lesson['id']}_chunk_{chunk['chunkIndex']}",
                    lesson["id"],
                    chunk["content"],
                    chunk["chunkIndex"],
                    vec,
                )

            print(f"    → embedded and stored")

        count = await fetch_all("SELECT COUNT(*) as cnt FROM lesson_chunk")
        print(f"\nTotal chunks in DB: {count[0]['cnt']}")

    finally:
        await disconnect_db()


if __name__ == "__main__":
    asyncio.run(embed_all_lessons())
