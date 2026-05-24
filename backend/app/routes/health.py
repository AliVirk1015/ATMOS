from fastapi import APIRouter

from app.core.database import get_asyncpg_pool

router = APIRouter()


@router.get("/health")
async def health() -> dict[str, str]:
    db_ok = False
    try:
        pool = await get_asyncpg_pool()
        async with pool.acquire() as conn:
            await conn.fetchval("SELECT 1")
        db_ok = True
    except Exception:
        pass
    return {"status": "ok", "database": "connected" if db_ok else "disconnected"}
