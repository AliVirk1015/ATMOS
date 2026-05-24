import pytest
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_websocket():
    with client.websocket_connect("/api/ws/") as websocket:
        websocket.send_text("Hello")
        data = websocket.receive_text()
        assert "Echo: Hello" in data
