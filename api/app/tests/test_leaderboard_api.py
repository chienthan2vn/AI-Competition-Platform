import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session
from app.main import app
from app.models.user import User, UserRole
from app.models.competition import Competition
from app.models.leaderboard import Leaderboard
from app.models.submission import Submission, SubmissionStatus
from app.db.session import SessionLocal
import uuid
from datetime import datetime, timedelta

client = TestClient(app)

@pytest.fixture
def db_session():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def get_auth_token(role: str = UserRole.USER):
    suffix = str(uuid.uuid4())[:8]
    email = f"{role}_{suffix}@example.com"
    username = f"{role}_{suffix}"
    password = "testpassword"
    
    # Register
    client.post(
        "/api/v1/auth/register",
        json={"email": email, "username": username, "password": password, "full_name": "Test User"}
    )
    
    # Manually update role in DB if needed (or through admin API)
    db = SessionLocal()
    user = db.query(User).filter(User.email == email).first()
    user.role = role
    db.commit()
    db.close()
    
    # Login
    resp = client.post(
        "/api/v1/auth/login",
        json={"email": email, "password": password}
    )
    return resp.json()["data"]["access_token"], email

def test_get_public_leaderboard(db_session: Session):
    # 1. Setup
    comp_id = str(uuid.uuid4())
    comp = Competition(
        id=comp_id, 
        title="API Test Comp", 
        slug=f"api-test-{comp_id[:8]}", 
        status="public"
    )
    db_session.add(comp)
    
    user1 = User(id=str(uuid.uuid4()), username=f"u1_{comp_id[:4]}", email=f"u1_{comp_id[:4]}@t.com", hashed_password="pw")
    db_session.add(user1)
    
    lb = Leaderboard(
        id=str(uuid.uuid4()),
        competition_id=comp_id,
        user_id=user1.id,
        rank=1,
        score=0.95,
        submission_count=5,
        rank_change=0
    )
    db_session.add(lb)
    db_session.commit()
    
    # 2. Test
    response = client.get(f"/api/v1/leaderboard/{comp_id}/public")
    assert response.status_code == 200
    data = response.json()["data"]
    assert data["total"] == 1
    assert data["items"][0]["score"] == 0.95
    assert data["items"][0]["rank"] == 1

def test_private_leaderboard_restrictions(db_session: Session):
    # 1. Setup competition in progress
    comp_id = str(uuid.uuid4())
    comp = Competition(
        id=comp_id, 
        title="Active Comp", 
        slug=f"active-test-{comp_id[:8]}", 
        status="public",
        end_date=datetime.utcnow() + timedelta(days=1)
    )
    db_session.add(comp)
    db_session.commit()
    
    token, _ = get_auth_token(UserRole.USER)
    headers = {"Authorization": f"Bearer {token}"}
    
    # 2. Test (Should be 403)
    response = client.get(f"/api/v1/leaderboard/{comp_id}/private", headers=headers)
    assert response.status_code == 403

def test_admin_manual_refresh(db_session: Session):
    # 1. Setup
    comp_id = str(uuid.uuid4())
    comp = Competition(
        id=comp_id, 
        title="Admin Refresh Test", 
        slug=f"admin-test-{comp_id[:8]}", 
        status="public"
    )
    db_session.add(comp)
    
    user1 = User(id=str(uuid.uuid4()), username=f"ru1_{comp_id[:4]}", email=f"ru1_{comp_id[:4]}@t.com", hashed_password="pw")
    db_session.add(user1)
    db_session.commit()
    
    # Add a completed submission
    sub = Submission(
        id=str(uuid.uuid4()),
        competition_id=comp_id,
        user_id=user1.id,
        status=SubmissionStatus.COMPLETED,
        public_score=1.0,
        zip_path="mock.zip"
    )
    db_session.add(sub)
    db_session.commit()
    
    admin_token, _ = get_auth_token(UserRole.SUPER_ADMIN)
    headers = {"Authorization": f"Bearer {admin_token}"}
    
    # 2. Refresh
    response = client.post(f"/api/v1/leaderboard/{comp_id}/refresh", headers=headers)
    assert response.status_code == 200
    
    # 3. Verify LB cache exists
    lb = db_session.query(Leaderboard).filter(Leaderboard.competition_id == comp_id).first()
    assert lb is not None
    assert lb.score == 1.0
