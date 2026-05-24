import json

from fastapi import APIRouter

from app.core.database import fetch_all, fetch_one, fetch_val
from app.models.schemas import AdminMetricsResponse, OutcomeNarrativeResponse, PlatformMetricResponse
from app.services.translation import generate_outcome_narrative

router = APIRouter()


@router.get("/metrics", response_model=AdminMetricsResponse)
async def get_admin_metrics() -> AdminMetricsResponse:
    rows = await fetch_all(
        """SELECT id, metric, value, period, "recordedAt"
           FROM platform_metric
           ORDER BY "recordedAt" DESC
           LIMIT 100"""
    )

    stored = [
        PlatformMetricResponse(
            id=r["id"],
            metric=r["metric"],
            value=r["value"],
            period=r["period"],
            recordedAt=r["recordedAt"],
        )
        for r in rows
    ]

    total_enrollments = await fetch_val('SELECT COUNT(*) FROM enrollment') or 0
    total_completions = await fetch_val(
        "SELECT COUNT(*) FROM enrollment WHERE status = 'COMPLETED'"
    ) or 0
    total_courses = await fetch_val(
        "SELECT COUNT(*) FROM course WHERE status = 'PUBLISHED'"
    ) or 0
    active_users = await fetch_val(
        """SELECT COUNT(DISTINCT "userId") FROM progress
           WHERE "createdAt" > NOW() - INTERVAL '30 days'"""
    ) or 0

    computed = [
        PlatformMetricResponse(
            id="computed-enrollments",
            metric="total_enrollments",
            value=float(total_enrollments),
            period="all_time",
            recordedAt=None,
        ),
        PlatformMetricResponse(
            id="computed-completions",
            metric="total_completions",
            value=float(total_completions),
            period="all_time",
            recordedAt=None,
        ),
        PlatformMetricResponse(
            id="computed-courses",
            metric="total_courses",
            value=float(total_courses),
            period="all_time",
            recordedAt=None,
        ),
        PlatformMetricResponse(
            id="computed-active-users",
            metric="active_users_30d",
            value=float(active_users),
            period="30d",
            recordedAt=None,
        ),
    ]

    return AdminMetricsResponse(metrics=stored + computed)


@router.post("/outcome-narrative", response_model=OutcomeNarrativeResponse)
async def get_outcome_narrative() -> OutcomeNarrativeResponse:
    narrative = await generate_outcome_narrative()
    return OutcomeNarrativeResponse(narrative=narrative)