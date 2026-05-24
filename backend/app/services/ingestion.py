from fastapi import UploadFile


async def process_file(file: UploadFile) -> str:
    """Process an uploaded file (PDF, TXT) and ingest into vector DB.

    Stub: reads content and returns success.
    Replace with PyPDF2/pdfplumber for PDFs or unstructured for docs.
    """
    content = await file.read()
    # text = content.decode("utf-8", errors="ignore")
    # await vector_db.add_documents([text])
    return "ingested"
