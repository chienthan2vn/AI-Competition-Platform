import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.models.user import UserRole
from uuid import uuid4

client = TestClient(app)

def test_public_system_health():
    response = client.get("/api/v1/system/health")
    assert response.status_code == 200
    assert response.json()["status"] == "success"

def test_auth_registration():
    suffix = str(uuid4())[:8]
    email = f"test_{suffix}@example.com"
    username = f"testuser_{suffix}"
    password = "testpassword"
    
    # Registration
    response = client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "username": username,
            "password": password,
            "full_name": "Test User"
        }
    )
    assert response.status_code == 200
    assert response.json()["data"]["email"] == email
    return {"email": email, "password": password, "username": username}

def test_auth_login_workflow():
    reg_data = test_auth_registration()
    
    # Login
    response = client.post(
        "/api/v1/auth/login",
        json={
            "email": reg_data["email"],
            "password": reg_data["password"]
        }
    )
    assert response.status_code == 200
    assert "access_token" in response.json()["data"]
    return response.json()["data"]["access_token"], reg_data

def test_users_me():
    token, reg_data = test_auth_login_workflow()
    response = client.get(
        "/api/v1/users/me",
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 200
    assert response.json()["data"]["email"] == reg_data["email"]

def test_admin_access_denied_for_user():
    token, _ = test_auth_login_workflow()
    response = client.get(
        "/api/v1/admin/status",
        headers={"Authorization": f"Bearer {token}"}
    )
    # Default role is USER, so should be forbidden
    assert response.status_code == 403
