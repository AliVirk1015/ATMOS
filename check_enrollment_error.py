import asyncio
from backend.app.core.database import fetch_one, execute, connect_db, close_db
import sys
import os

# We need to set up path to import backend
sys.path.append(os.path.abspath('backend'))

async def main():
    await connect_db()
    
    course_id = 'cmp47iywj0006yctrvs9hs5bq'
    user_id = '51zteGV97eeyfnY1rDShi3dMekRokd4y'
    
    course = await fetch_one("SELECT id, status FROM course WHERE id = $1", course_id)
    print("Course in DB:", dict(course) if course else None)
    if course:
        print("Course is PUBLISHED?", course['status'] == 'PUBLISHED')
        
    profile = await fetch_one('SELECT id, "userId", role FROM user_profile WHERE "userId" = $1', user_id)
    print("User profile in DB:", dict(profile) if profile else None)
    
    enrollment = await fetch_one('SELECT id FROM enrollment WHERE "userId" = $1 AND "courseId" = $2', user_id, course_id)
    print("Enrollment in DB:", dict(enrollment) if enrollment else None)

    await close_db()

if __name__ == "__main__":
    asyncio.run(main())
