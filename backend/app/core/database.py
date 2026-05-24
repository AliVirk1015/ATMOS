import asyncpg

from app.core.config import settings


asyncpg_pool: asyncpg.Pool | None = None


def _clean_pg_url(url: str) -> str:
    stripped = url.replace("+asyncpg", "")
    parts = stripped.split("?")
    if len(parts) > 1:
        params = [p for p in parts[1].split("&")
                  if not p.startswith("channel_binding=")
                  and not p.startswith("connect_timeout=")]
        return parts[0] + "?" + "&".join(params)
    return stripped


async def connect_db() -> None:
    global asyncpg_pool
    url = _clean_pg_url(settings.database_url)
    asyncpg_pool = await asyncpg.create_pool(url, min_size=0, max_size=5, command_timeout=30)

    await execute(r"""
        CREATE TABLE IF NOT EXISTS podcast (
            id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
            user_id         TEXT NOT NULL DEFAULT '',
            course_id       TEXT,
            lesson_id       TEXT,
            topic           TEXT NOT NULL,
            transcript      TEXT NOT NULL DEFAULT '',
            audio_data      BYTEA NOT NULL,
            duration_seconds INTEGER NOT NULL DEFAULT 0,
            voice_host_a    TEXT NOT NULL DEFAULT 'Kore',
            voice_host_b    TEXT NOT NULL DEFAULT 'Puck',
            language        TEXT NOT NULL DEFAULT 'English',
            created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
        )
    """)


async def disconnect_db() -> None:
    global asyncpg_pool
    if asyncpg_pool:
        await asyncpg_pool.close()
        asyncpg_pool = None


async def get_asyncpg_pool() -> asyncpg.Pool:
    if asyncpg_pool is None:
        raise RuntimeError("Database pool not initialized")
    return asyncpg_pool


async def fetch_one(sql: str, *args):
    pool = await get_asyncpg_pool()
    async with pool.acquire() as conn:
        return await conn.fetchrow(sql, *args)


async def fetch_all(sql: str, *args):
    pool = await get_asyncpg_pool()
    async with pool.acquire() as conn:
        return await conn.fetch(sql, *args)


async def fetch_val(sql: str, *args):
    pool = await get_asyncpg_pool()
    async with pool.acquire() as conn:
        return await conn.fetchval(sql, *args)


async def execute(sql: str, *args):
    pool = await get_asyncpg_pool()
    async with pool.acquire() as conn:
        return await conn.execute(sql, *args)
