from fastapi import APIRouter, HTTPException

from app.models.schemas import (
    CourseTypeEnum,
    CourseStatusEnum,
    CourseListResponse,
    ModuleListResponse,
    LessonListResponse,
)
from app.services.courses import get_courses, get_modules, get_lessons

router = APIRouter()


@router.get("", response_model=CourseListResponse)
async def list_courses(
    type: CourseTypeEnum | None = None,
    language: str | None = None,
    status: CourseStatusEnum = CourseStatusEnum.PUBLISHED,
    userId: str | None = None,
):
    courses = await get_courses(
        type_filter=type,
        language=language,
        status=status.value,
        user_id=userId,
    )
    return CourseListResponse(courses=courses, total=len(courses))


@router.get("/{course_id}/modules", response_model=ModuleListResponse)
async def list_modules(
    course_id: str,
    userId: str | None = None,
):
    result = await get_modules(course_id, user_id=userId)
    if result is None:
        raise HTTPException(status_code=404, detail="Course not found")
    return ModuleListResponse(**result)


@router.get("/{course_id}/modules/{module_id}/lessons", response_model=LessonListResponse)
async def list_lessons(
    course_id: str,
    module_id: str,
    userId: str | None = None,
):
    result = await get_lessons(module_id, course_id, user_id=userId)
    if result is None:
        raise HTTPException(status_code=404, detail="Module not found in this course")
    return LessonListResponse(**result)
