from fastapi import APIRouter, HTTPException

from app.models.schemas import GroupMatchRequest, GroupMatchResponse, GroupListResponse, MatchReasonResponse, StudyGroupResponse
from app.services.groups import match_study_groups, get_study_groups

router = APIRouter()


def _to_response(groups: list[dict]) -> list[StudyGroupResponse]:
    result = []
    for g in groups:
        mr = None
        if g.get("matchReason"):
            mr = MatchReasonResponse(**g["matchReason"])
        result.append(StudyGroupResponse(
            id=g["id"],
            courseId=g["courseId"],
            name=g["name"],
            studentIds=g["studentIds"],
            matchReason=mr,
            createdAt=g["createdAt"],
        ))
    return result


@router.post("/match", response_model=GroupMatchResponse)
async def match_groups_route(request: GroupMatchRequest) -> GroupMatchResponse:
    groups = await match_study_groups(request.courseId)
    return GroupMatchResponse(groups=_to_response(groups))


@router.get("/{courseId}", response_model=GroupListResponse)
async def list_study_groups(courseId: str) -> GroupListResponse:
    groups = await get_study_groups(courseId)
    return GroupListResponse(groups=_to_response(groups))