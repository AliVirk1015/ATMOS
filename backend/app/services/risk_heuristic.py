import statistics
from dataclasses import dataclass

WEIGHTS = {
    "login_frequency": 0.30,
    "avg_score": 0.25,
    "time_on_task": 0.20,
    "streak": 0.15,
    "progress_rate": 0.10,
}

FACTOR_DESCRIPTIONS = {
    "login_frequency": "How often the student logs in relative to the class",
    "avg_score": "Average assessment score normalized against class performance",
    "time_on_task": "Time spent on learning activities per session",
    "streak": "Consecutive days of learning activity",
    "progress_rate": "Course completion percentage relative to expected pace",
}

RECOMMENDATIONS = {
    "HIGH": "Student is at significant risk of dropping out. Schedule a 1-on-1 check-in, offer simplified remedial content, and activate peer support pairing.",
    "MEDIUM": "Student shows warning signs. Send motivational nudges, recommend review sessions for weak topics, and monitor closely.",
    "LOW": "Student is on track. Encourage continued engagement and consider advanced content or peer mentoring opportunities.",
}


@dataclass
class RiskResult:
    risk_level: str
    confidence: float
    factors: list[dict]
    recommendation: str


def compute_risk(factors: dict[str, float]) -> RiskResult:
    score = sum(factors[k] * WEIGHTS[k] for k in WEIGHTS)

    if score < 0.35:
        risk_level = "HIGH"
    elif score < 0.60:
        risk_level = "MEDIUM"
    else:
        risk_level = "LOW"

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
            "weight": WEIGHTS[k],
            "description": FACTOR_DESCRIPTIONS[k],
        }
        for k, v in factors.items()
    ]

    recommendation = RECOMMENDATIONS[risk_level]

    return RiskResult(
        risk_level=risk_level,
        confidence=round(confidence, 2),
        factors=factor_list,
        recommendation=recommendation,
    )


def normalize_login_frequency(distinct_login_days: int) -> float:
    return min(distinct_login_days / 15.0, 1.0)


def normalize_avg_score(avg_score: float | None) -> float:
    if avg_score is None:
        return 0.0
    return min(avg_score / 100.0, 1.0)


def normalize_time_on_task(avg_seconds: float | None) -> float:
    if avg_seconds is None or avg_seconds <= 0:
        return 0.0
    return min(avg_seconds / 600.0, 1.0)


def normalize_streak(streak_days: int) -> float:
    return min(streak_days / 7.0, 1.0)


def normalize_progress_rate(completed: int, total: int) -> float:
    if total == 0:
        return 0.0
    return min(completed / total, 1.0)