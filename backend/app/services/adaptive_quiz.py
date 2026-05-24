from __future__ import annotations

from typing import Iterable

WEAK_THRESHOLD = 0.4
STRONG_THRESHOLD = 0.7


def tier_topics(rows: Iterable[dict]) -> dict[str, list[str]]:
    tiers = {"weak": [], "medium": [], "strong": []}
    for row in rows:
        mastery = row.get("masteryScore")
        topic = row.get("topic")
        if topic is None or mastery is None:
            continue
        if mastery < WEAK_THRESHOLD:
            tiers["weak"].append(topic)
        elif mastery <= STRONG_THRESHOLD:
            tiers["medium"].append(topic)
        else:
            tiers["strong"].append(topic)
    return tiers


def _fill_targets(
    targets: list[dict],
    topics: list[str],
    difficulty: str,
    count: int,
) -> None:
    if not topics or count <= 0:
        return
    idx = 0
    for _ in range(count):
        targets.append({"topic": topics[idx % len(topics)], "difficulty": difficulty})
        idx += 1


def build_target_topics(
    weak: list[str],
    medium: list[str],
    strong: list[str],
    total_questions: int = 5,
) -> list[dict[str, str]]:
    if total_questions <= 0:
        return []

    weak_count = int(round(total_questions * 0.6))
    medium_count = int(round(total_questions * 0.3))
    strong_count = total_questions - weak_count - medium_count

    targets: list[dict[str, str]] = []
    _fill_targets(targets, weak, "easy", weak_count)
    _fill_targets(targets, medium, "medium", medium_count)
    _fill_targets(targets, strong, "hard", strong_count)

    if len(targets) < total_questions:
        remaining = total_questions - len(targets)
        fallback_pool = weak + medium + strong
        if not fallback_pool:
            return targets
        for i in range(remaining):
            targets.append({
                "topic": fallback_pool[i % len(fallback_pool)],
                "difficulty": "medium",
            })

    return targets


def infer_topics_from_lessons(lessons: Iterable[dict], module_title: str) -> list[str]:
    topics: list[str] = []
    seen = set()
    for lesson in lessons:
        title = lesson.get("title")
        if not title:
            continue
        if title not in seen:
            topics.append(title)
            seen.add(title)
    if not topics and module_title:
        topics.append(module_title)
    return topics[:6]
