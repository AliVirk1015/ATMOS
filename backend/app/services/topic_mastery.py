from __future__ import annotations

from collections import defaultdict
from datetime import datetime
import uuid

from app.core.database import execute, fetch_all, fetch_one

EMA_WEIGHT = 0.7


def compute_ema(previous: float | None, attempt_accuracy: float) -> float:
    if previous is None:
        return attempt_accuracy
    return (EMA_WEIGHT * previous) + ((1 - EMA_WEIGHT) * attempt_accuracy)


def compute_attempt_topic_accuracy(questions: list[dict], responses: list[dict]) -> dict[str, dict]:
    if not questions or not responses:
        return {}

    response_lookup = {r.get("questionIndex"): r for r in responses}
    stats: dict[str, dict] = defaultdict(lambda: {"correct": 0, "total": 0})
    for idx, question in enumerate(questions):
        topic = question.get("topic")
        if not topic:
            continue
        resp = response_lookup.get(idx)
        if resp is None:
            continue
        stats[topic]["total"] += 1
        if resp.get("isCorrect"):
            stats[topic]["correct"] += 1

    result = {}
    for topic, data in stats.items():
        total = data["total"]
        correct = data["correct"]
        accuracy = (correct / total) if total else 0.0
        result[topic] = {
            "accuracy": accuracy,
            "correct": correct,
            "total": total,
        }
    return result


async def update_topic_mastery(user_id: str, module_id: str, topic_stats: dict[str, dict]) -> None:
    if not topic_stats:
        return

    now = datetime.utcnow()
    for topic, stats in topic_stats.items():
        existing = await fetch_one(
            """
            SELECT id, "masteryScore", "attemptsCount", "correctCount", "totalCount"
            FROM topic_mastery
            WHERE "userId" = $1 AND "moduleId" = $2 AND topic = $3
            """,
            user_id,
            module_id,
            topic,
        )

        accuracy = stats["accuracy"]
        correct = stats["correct"]
        total = stats["total"]

        if existing:
            mastery = compute_ema(existing["masteryScore"], accuracy)
            attempts = existing["attemptsCount"] + 1
            correct_total = existing["correctCount"] + correct
            total_count = existing["totalCount"] + total

            await execute(
                """
                UPDATE topic_mastery
                SET "masteryScore" = $1,
                    "attemptsCount" = $2,
                    "correctCount" = $3,
                    "totalCount" = $4,
                    "lastAssessedAt" = $5,
                    "updatedAt" = $5
                WHERE id = $6
                """,
                mastery,
                attempts,
                correct_total,
                total_count,
                now,
                existing["id"],
            )
        else:
            topic_id = str(uuid.uuid4())
            await execute(
                """
                INSERT INTO topic_mastery (
                    id, "userId", "moduleId", topic, "attemptsCount",
                    "correctCount", "totalCount", "masteryScore",
                    "lastAssessedAt", "createdAt", "updatedAt"
                ) VALUES (
                    $1, $2, $3, $4, 1, $5, $6, $7, $8, $8, $8
                )
                """,
                topic_id,
                user_id,
                module_id,
                topic,
                correct,
                total,
                accuracy,
                now,
            )


async def get_topic_mastery(user_id: str, module_id: str) -> list[dict]:
    return await fetch_all(
        """
        SELECT topic, "masteryScore"
        FROM topic_mastery
        WHERE "userId" = $1 AND "moduleId" = $2
        """,
        user_id,
        module_id,
    )
