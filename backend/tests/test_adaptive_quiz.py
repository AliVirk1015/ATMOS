import pytest

from app.services.adaptive_quiz import build_target_topics, tier_topics, infer_topics_from_lessons
from app.services.topic_mastery import compute_ema


def test_compute_ema_first_attempt_returns_attempt_accuracy():
    assert compute_ema(None, 0.6) == 0.6


def test_compute_ema_blends_previous_and_attempt():
    assert compute_ema(0.8, 0.2) == pytest.approx(0.62)


def test_tier_topics_splits_by_mastery_thresholds():
    rows = [
        {"topic": "python", "masteryScore": 0.3},
        {"topic": "sql", "masteryScore": 0.5},
        {"topic": "ml", "masteryScore": 0.9},
    ]
    tiers = tier_topics(rows)
    assert tiers["weak"] == ["python"]
    assert tiers["medium"] == ["sql"]
    assert tiers["strong"] == ["ml"]


def test_build_target_topics_rebalances_when_strong_empty():
    targets = build_target_topics(
        weak=["python", "pandas"],
        medium=["sql"],
        strong=[],
        total_questions=5,
    )
    assert len(targets) == 5
    assert all(t["difficulty"] in {"easy", "medium", "hard"} for t in targets)
    assert all(t["topic"] in {"python", "pandas", "sql"} for t in targets)
    assert sum(1 for t in targets if t["difficulty"] == "hard") == 0
    assert sum(1 for t in targets if t["difficulty"] == "easy") >= 3


def test_infer_topics_from_lessons_prefers_titles():
    lessons = [
        {"title": "Python Basics"},
        {"title": "SQL Joins"},
        {"title": "Python Basics"},
    ]
    topics = infer_topics_from_lessons(lessons, "Module Title")
    assert topics == ["Python Basics", "SQL Joins"]
