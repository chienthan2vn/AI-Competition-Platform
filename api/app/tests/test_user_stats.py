import pytest
from fastapi.testclient import TestClient
from app.main import app
from uuid import uuid4

client = TestClient(app)

def test_user_stats():
    # 1. Register and Login a user
    suffix = str(uuid4())[:8]
    email = f"user_{suffix}@example.com"
    password = "testpassword"
    client.post("/api/v1/auth/register", json={
        "email": email,
        "username": f"user_{suffix}",
        "password": password,
        "full_name": "Test User"
    })
    
    login_res = client.post("/api/v1/auth/login", json={
        "email": email,
        "password": password
    })
    token = login_res.json()["data"]["access_token"]
    
    # 2. Get stats (should be all zeros)
    response = client.get(
        "/api/v1/users/me/stats",
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 200
    assert response.json()["data"]["competition_count"] == 0
    assert response.json()["data"]["submission_count"] == 0
    
    # 3. Join a competition and check stats again
    list_res = client.get("/api/v1/competitions/")
    competitions = list_res.json()["data"]
    if competitions:
        comp_id = competitions[0]["id"]
        client.post(
            f"/api/v1/competitions/{comp_id}/enroll",
            headers={"Authorization": f"Bearer {token}"}
        )
        
        response = client.get(
            "/api/v1/users/me/stats",
            headers={"Authorization": f"Bearer {token}"}
        )
        assert response.status_code == 200
        assert response.json()["data"]["competition_count"] == 1
