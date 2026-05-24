from fastapi import APIRouter

from app.routes import health, query, upload, ws, courses, tutor, content
from app.routes import (
    analytics,
    insights,
    groups,
    i18n,
    admin,
    risk,
    gamification,
    podcast,
)
from app.routes import onboarding, learning_path, enrollment, progress, dashboard
from app.routes import assessments, profile, knowledge_map, talent, lesson, reexplain

router = APIRouter()

router.include_router(health.router, tags=["health"])
router.include_router(query.router, prefix="/query", tags=["query"])
router.include_router(upload.router, prefix="/upload", tags=["upload"])
router.include_router(ws.router, prefix="/ws", tags=["websocket"])
router.include_router(courses.router, prefix="/courses", tags=["courses"])
router.include_router(tutor.router, prefix="/tutor", tags=["tutor"])
router.include_router(content.router, prefix="/content", tags=["content"])
router.include_router(analytics.router, prefix="/analytics", tags=["analytics"])
router.include_router(insights.router, prefix="/insights", tags=["insights"])
router.include_router(groups.router, prefix="/groups", tags=["groups"])
router.include_router(i18n.router, prefix="/i18n", tags=["i18n"])
router.include_router(admin.router, prefix="/admin", tags=["admin"])
router.include_router(risk.router, prefix="/risk", tags=["risk"])
router.include_router(
    gamification.router, prefix="/gamification", tags=["gamification"]
)
router.include_router(podcast.router, prefix="/podcast", tags=["podcast"])
router.include_router(onboarding.router, prefix="/onboarding", tags=["onboarding"])
router.include_router(
    learning_path.router, prefix="/learning-path", tags=["learning-path"]
)
router.include_router(enrollment.router, prefix="/enroll", tags=["enrollment"])
router.include_router(progress.router, prefix="/progress", tags=["progress"])
router.include_router(assessments.router, prefix="/assessments", tags=["assessments"])
router.include_router(profile.router, prefix="/profile", tags=["profile"])
router.include_router(dashboard.router, prefix="/dashboard", tags=["dashboard"])
router.include_router(knowledge_map.router, prefix="/knowledge-map", tags=["knowledge-map"])
router.include_router(talent.router, prefix="/talent", tags=["talent"])
router.include_router(lesson.router, prefix="/lessons", tags=["lessons"])
router.include_router(reexplain.router, prefix="/reexplain", tags=["reexplain"])
