import json
import uuid
from datetime import datetime

from app.core.database import execute, fetch_all, fetch_one, fetch_val
from app.services.gamification import award_xp, claim_badge
from app.services.knowledge_graph import update_mastery_from_assessment
from app.services.topic_mastery import compute_attempt_topic_accuracy, update_topic_mastery


async def submit_assessment(
    user_id: str,
    module_id: str,
    type_: str,
    questions: list[dict],
    responses: list[dict],
    score: float,
) -> dict:
    now = datetime.utcnow()

    assessment_id = str(uuid.uuid4())
    await execute(
        """INSERT INTO assessment (id, "userId", "moduleId", type, questions, responses, score, "createdAt")
           VALUES ($1, $2, $3, $4, $5::jsonb, $6::jsonb, $7, $8)""",
        assessment_id, user_id, module_id, type_,
        json.dumps(questions), json.dumps(responses), score, now,
    )

    xp_result = None
    earned_badges = []

    if score == 100.0:
        xp_result = await award_xp(user_id, "perfect_quiz")
        badge = await claim_badge(user_id, "quiz_ace")
        if badge:
            earned_badges.append(badge)

    lessons = await fetch_all(
        'SELECT id, title FROM lesson WHERE "moduleId" = $1', module_id,
    )
    for lesson in lessons:
        progress_id = str(uuid.uuid4())
        await execute(
            """INSERT INTO progress (id, "userId", "lessonId", status, score, "updatedAt")
               VALUES ($1, $2, $3, 'COMPLETED', $4, $5)
               ON CONFLICT ("userId", "lessonId")
               DO UPDATE SET score = $4, status = 'COMPLETED', "updatedAt" = $5""",
            progress_id, user_id, lesson["id"], score, now,
        )

    topic_stats = compute_attempt_topic_accuracy(questions, responses)
    await update_topic_mastery(user_id, module_id, topic_stats)

    await update_mastery_from_assessment(
        user_id=user_id,
        module_id=module_id,
        questions=questions,
        responses=responses
    )

    return {
        "assessment": {
            "id": assessment_id,
            "userId": user_id,
            "moduleId": module_id,
            "type": type_,
            "score": score,
        },
        "xpAwarded": xp_result,
        "badgesEarned": earned_badges,
    }
