import asyncio
from app.core.database import fetch_one, execute, connect_db, disconnect_db
import uuid
from datetime import datetime

async def main():
    await connect_db()
    
    user_id = '51zteGV97eeyfnY1rDShi3dMekRokd4y'
    
    # check user
    user = await fetch_one('SELECT * FROM "user" WHERE id = $1', user_id)
    print("User in DB:", dict(user) if user else None)
    
    if user:
        # check profile
        profile = await fetch_one('SELECT id FROM user_profile WHERE "userId" = $1', user_id)
        if not profile:
            now = datetime.utcnow()
            pid = str(uuid.uuid4())
            await execute(
                'INSERT INTO user_profile (id, "userId", role, "createdAt", "updatedAt") VALUES ($1, $2, $3, $4, $5)',
                pid, user_id, 'STUDENT', now, now
            )
            print("Created UserProfile for user")
        else:
            print("UserProfile already exists")
    
    await disconnect_db()

if __name__ == "__main__":
    asyncio.run(main())
