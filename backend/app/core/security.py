# Auth utilities placeholder
# For a 6h hackathon, auth is usually skipped.
# Add JWT or API key validation here if needed.

from fastapi import HTTPException, Header
from typing import Annotated


async def verify_api_key(x_api_key: Annotated[str | None, Header()] = None) -> None:
    """Placeholder API key check."""
    # if x_api_key != "supersecret":
    #     raise HTTPException(status_code=401, detail="Invalid API key")
    pass
