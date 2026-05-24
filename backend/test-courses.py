import asyncio
import asyncpg
import os
from dotenv import load_dotenv

load_dotenv()
async def main():
    conn = await asyncpg.connect(os.getenv('DATABASE_URL'))
    res = await conn.fetch('SELECT id, slug, title FROM course')
    print('courses', res)
    await conn.close()

asyncio.run(main())
