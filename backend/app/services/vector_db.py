async def search(query: str, top_k: int = 5) -> list[dict]:
    """Search vector database for relevant chunks. Stub implementation."""
    return [
        {"id": i, "text": f"Relevant chunk {i} for '{query}'", "score": 0.9 - i * 0.1}
        for i in range(top_k)
    ]


async def add_documents(texts: list[str]) -> None:
    """Add texts to the vector database. Stub implementation."""
    pass
