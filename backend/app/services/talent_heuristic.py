import statistics
from dataclasses import dataclass

TALENT_WEIGHTS = {
    "avg_quiz_score": 0.30,
    "completion_rate": 0.25,
    "learning_velocity": 0.20,
    "streak_consistency": 0.15,
    "level_progression": 0.10,
}

TALENT_FACTOR_DESCRIPTIONS = {
    "avg_quiz_score": "Average assessment scores across all quizzes",
    "completion_rate": "Percentage of course content completed",
    "learning_velocity": "Lessons completed per active day (efficiency)",
    "streak_consistency": "Consecutive days of learning activity",
    "level_progression": "XP-based level relative to class average",
}

TALENT_RECOMMENDATIONS = {
    "HIGH": "Consider: peer mentoring, TA opportunity, or advanced content unlock.",
    "EMERGING": "Recommend: challenge problems, study group leadership, advanced projects.",
    "STANDARD": "",
}


@dataclass
class TalentResult:
    talent_level: str
    composite_score: float
    confidence: float
    factors: list[dict]
    recommendation: str


def compute_talent(factors: dict[str, float]) -> TalentResult:
    score = sum(factors[k] * TALENT_WEIGHTS[k] for k in TALENT_WEIGHTS)

    if score >= 0.75:
        talent_level = "HIGH"
    elif score >= 0.55:
        talent_level = "EMERGING"
    else:
        talent_level = "STANDARD"

    vals = list(factors.values())
    if len(vals) > 1:
        stdev = statistics.stdev(vals)
        confidence = max(0.3, min(1.0, 1.0 - stdev))
    else:
        confidence = 1.0

    factor_list = [
        {
            "name": k,
            "value": round(v, 2),
            "weight": TALENT_WEIGHTS[k],
            "description": TALENT_FACTOR_DESCRIPTIONS[k],
        }
        for k, v in factors.items()
    ]

    return TalentResult(
        talent_level=talent_level,
        composite_score=round(score, 2),
        confidence=round(confidence, 2),
        factors=factor_list,
        recommendation=TALENT_RECOMMENDATIONS[talent_level],
    )


def normalize_quiz_score(avg_score: float | None) -> float:
    if avg_score is None:
        return 0.0
    return min(avg_score / 100.0, 1.0)


def normalize_completion_rate(completed: int, total: int) -> float:
    if total == 0:
        return 0.0
    return min(completed / total, 1.0)


def normalize_learning_velocity(lessons_completed: int, active_days: int) -> float:
    if active_days == 0:
        return 0.0
    return min((lessons_completed / active_days) / 3.0, 1.0)


def normalize_streak_consistency(streak_days: int) -> float:
    return min(streak_days / 7.0, 1.0)


def normalize_level_progression(xp: int, class_avg_xp: float) -> float:
    if class_avg_xp == 0:
        return 0.5
    return min(max(xp / class_avg_xp * 0.5, 0.0), 1.0)
