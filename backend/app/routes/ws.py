from fastapi import APIRouter, WebSocket, WebSocketDisconnect

router = APIRouter()


@router.websocket("/")
async def websocket_endpoint(websocket: WebSocket) -> None:
    """WebSocket for real-time streaming (chat, tokens, etc.)."""
    await websocket.accept()
    try:
        while True:
            data = await websocket.receive_text()
            # Echo back for scaffold. Replace with streaming LLM tokens.
            await websocket.send_text(f"Echo: {data}")
    except WebSocketDisconnect:
        pass
