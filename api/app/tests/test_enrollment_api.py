import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.core import security
from uuid import uuid4

client = TestClient(app)

def test_enrollment_workflow():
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
    
    # 2. Create a competition (as admin/organizer or use existing)
    # For simplicity, we assume there's at least one public competition or we create one.
    # Let's create one via the API if we have permissions or just direct DB (but here we test API).
    # Since we don't have an easy way to get admin token here without more setup, 
    # let's assume competition ID is known or we list first available.
    
    list_res = client.get("/api/v1/competitions/")
    competitions = list_res.json()["data"]
    if not competitions:
        pytest.skip("No competitions available for testing enrollment")
        
    comp_id = competitions[0]["id"]
    
    # 3. Enroll in competition
    response = client.post(
        f"/api/v1/competitions/{comp_id}/enroll",
        headers={"Authorization": f"Bearer {token}"}
    )
    
    assert response.status_code == 200
    assert response.json()["data"]["competition_id"] == comp_id
    assert response.json()["data"]["status"] == "active"
    
    # 4. Try enrolling again (should fail or return existing)
    response = client.post(
        f"/api/v1/competitions/{comp_id}/enroll",
        headers={"Authorization": f"Bearer {token}"}
    )
    # Usually we want 400 or returning existing. Let's say 400 "Already enrolled"
    assert response.status_code == 400
    assert "already enrolled" in response.json()["message"].lower()
