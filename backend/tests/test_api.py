import pytest
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health():
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_query():
    response = client.post("/api/query/", json={"query": "Hello AI"})
    assert response.status_code == 200
    assert "answer" in response.json()
