import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.models.user import User, UserRole
from app.models.competition import Competition
from app.db.session import SessionLocal
from uuid import uuid4

client = TestClient(app)

@pytest.fixture
def admin_token():
    # Create a user
    suffix = str(uuid4())[:8]
    email = f"admin_{suffix}@example.com"
    username = f"admin_{suffix}"
    password = "password"
    
    # Register
    client.post(
        "/api/v1/auth/register",
        json={"email": email, "username": username, "password": password, "full_name": "Admin User"}
    )
    
    # Promote to Super Admin in DB
    db = SessionLocal()
    user = db.query(User).filter(User.email == email).first()
    user.role = UserRole.SUPER_ADMIN
    db.commit()
    db.close()
    
    # Login
    response = client.post(
        "/api/v1/auth/login",
        json={"email": email, "password": password}
    )
    return response.json()["data"]["access_token"]

def test_admin_dashboard_stats(admin_token):
    response = client.get(
        "/api/v1/admin/stats/dashboard",
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert response.status_code == 200
    data = response.json()["data"]
    assert "total_users" in data
    assert "dau" in data or "active_users" in data
    assert "submission_success_rate" in data

def test_admin_user_management(admin_token):
    # 1. Promote a user
    suffix = str(uuid4())[:8]
    user_email = f"user_{suffix}@example.com"
    client.post(
        "/api/v1/auth/register",
        json={"email": user_email, "username": f"user_{suffix}", "password": "password"}
    )
    
    db = SessionLocal()
    target_user = db.query(User).filter(User.email == user_email).first()
    user_id = target_user.id
    db.close()
    
    response = client.post(
        "/api/v1/admin/users/{}/promote".format(user_id),
        json={"role": "organizer"},
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert response.status_code == 200
    
    # 2. Reset password
    response = client.patch(
        "/api/v1/admin/users/{}/reset-password".format(user_id),
        json={"new_password": "new_secure_password"},
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert response.status_code == 200
    
    # 3. Batch delete
    response = client.request(
        "DELETE",
        "/api/v1/admin/users",
        json={"user_ids": [user_id]},
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert response.status_code == 200
    assert "deleted" in response.json()["message"]

def test_admin_competition_control(admin_token):
    # Create a competition (as admin/organizer)
    suffix = str(uuid4())[:8]
    response = client.post(
        "/api/v1/competitions/",
        json={
            "title": "Admin Test Competition",
            "slug": f"admin-test-{suffix}",
            "description": "Test",
            "status": "draft"
        },
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    comp_id = response.json()["data"]["id"]
    
    # Toggle status
    response = client.post(
        "/api/v1/admin/competitions/{}/toggle-status".format(comp_id),
        json={"status": "active"},
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert response.status_code == 200
    
    # Force refresh leaderboard
    response = client.post(
        "/api/v1/admin/competitions/{}/force-refresh-leaderboard".format(comp_id),
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert response.status_code == 200
    
    # List all with participant counts
    response = client.get(
        "/api/v1/admin/competitions",
        headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert response.status_code == 200
    assert any(c["id"] == comp_id for c in response.json()["data"])
    assert "participant_count" in response.json()["data"][0]
