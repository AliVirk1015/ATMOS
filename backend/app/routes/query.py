from fastapi import APIRouter

from app.models.schemas import QueryRequest, QueryResponse
from app.services.rag import rag_pipeline

router = APIRouter()


@router.post("", response_model=QueryResponse)
async def query(request: QueryRequest) -> QueryResponse:
    """Main AI endpoint. Accepts a query and returns an AI-generated answer."""
    result = await rag_pipeline(query=request.query)
    return QueryResponse(answer=result["response"])