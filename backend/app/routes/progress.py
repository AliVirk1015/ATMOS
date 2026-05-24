from fastapi import APIRouter, Query

from app.core.database import fetch_one, fetch_val, execute, fetch_all
from app.services.gamification import award_xp, check_and_claim_auto_badges


router = APIRouter()


@router.post("")
async def update_progress(
    lessonId: str = Query(...),
    status: str = Query(...),
    score: float | None = Query(None),
    timeSpentSeconds: int | None = Query(None),
    userId: str = Query(...),
):
    existing = await fetch_one(
        'SELECT id FROM progress WHERE "userId" = $1 AND "lessonId" = $2',
        userId, lessonId,
    )

    if existing:
        await execute(
            """
            UPDATE progress
            SET status = $1, score = $2, "timeSpentSeconds" = $3
            WHERE id = $4
            """,
            status, score, timeSpentSeconds, existing["id"],
        )
        progress_id = existing["id"]
    else:
        progress_id = await fetch_val(
            """
            INSERT INTO progress ("userId", "lessonId", status, score, "timeSpentSeconds")
            VALUES ($1, $2, $3, $4, $5)
            RETURNING id
            """,
            userId, lessonId, status, score, timeSpentSeconds,
        )

    xp_result = None
    earned_badges = []

    if status == "COMPLETED":
        xp_result = await award_xp(userId, "complete_lesson")
        earned_badges = await check_and_claim_auto_badges(userId)

        if score is not None and score == 100:
            await award_xp(userId, "perfect_quiz")

    return {
        "progress": {"id": progress_id},
        "xpAwarded": xp_result,
        "badgesEarned": earned_badges,
    }


@router.get("")
async def get_progress(userId: str = Query(...)):
    rows = await fetch_all(
        """
        SELECT p.id, p."userId", p."lessonId", p.status, p.score, p."timeSpentSeconds",
               l.title AS lesson_title, l."moduleId"
        FROM progress p
        JOIN lesson l ON l.id = p."lessonId"
        WHERE p."userId" = $1
        ORDER BY p."createdAt" DESC
        """,
        userId,
    )

    return {"progress": [dict(r) for r in rows] if rows else []}