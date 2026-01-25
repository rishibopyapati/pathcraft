import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_root_endpoint():
    """Test the root endpoint."""
    response = client.get("/")
    assert response.status_code == 200
    assert "message" in response.json()

def test_health_check():
    """Test the health check endpoint."""
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert "status" in data
    assert "timestamp" in data
    assert "redis_connected" in data

def test_create_learning_path():
    """Test creating a learning path."""
    payload = {
        "topic": "Machine Learning",
        "days": 30,
        "startDate": "2026-01-25"
    }
    response = client.post("/api/learning-path", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "jobId" in data
    assert "status" in data
    assert data["status"] == "pending"

def test_create_learning_path_invalid_topic():
    """Test creating a learning path with invalid topic."""
    payload = {
        "topic": "ML",  # Too short
        "days": 30,
        "startDate": "2026-01-25"
    }
    response = client.post("/api/learning-path", json=payload)
    assert response.status_code == 422  # Validation error

def test_create_learning_path_invalid_days():
    """Test creating a learning path with invalid days."""
    payload = {
        "topic": "Machine Learning",
        "days": 0,  # Too small
        "startDate": "2026-01-25"
    }
    response = client.post("/api/learning-path", json=payload)
    assert response.status_code == 422  # Validation error

def test_get_nonexistent_job_status():
    """Test getting status of non-existent job."""
    response = client.get("/api/learning-path/nonexistent-id")
    assert response.status_code == 404
