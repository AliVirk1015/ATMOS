from fastapi import APIRouter, UploadFile, File

from app.models.schemas import UploadResponse
from app.services.ingestion import process_file

router = APIRouter()


@router.post("", response_model=UploadResponse)
async def upload(file: UploadFile = File(...)) -> UploadResponse:
    """Upload a file (PDF, TXT) for ingestion into the vector DB."""
    result = await process_file(file)
    return UploadResponse(filename=file.filename, status=result)
