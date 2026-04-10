import pytest
import io
import zipfile
import os
from uuid import uuid4
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session
from app.main import app
from app.models.user import User, UserRole
from app.models.competition import Competition
from app.models.submission import Submission, ModerationStatus
from app.db.session import SessionLocal

client = TestClient(app)

@pytest.fixture
def db_session():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def get_auth_token(role=UserRole.USER):
    suffix = str(uuid4())[:8]
    email = f"mod_{suffix}@example.com"
    username = f"mod_{suffix}"
    password = "testpassword"
    
    # Register
    client.post(
        "/api/v1/auth/register",
        json={"email": email, "username": username, "password": password, "full_name": "Moderator"}
    )
    
    # Directly update role in DB for testing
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

def test_moderation_flow(db_session: Session):
    # 1. Setup Organizer and User
    org_token, org_email = get_auth_token(UserRole.ORGANIZER)
    user_token, user_email = get_auth_token(UserRole.USER)
    
    org_user = db_session.query(User).filter(User.email == org_email).first()
    norm_user = db_session.query(User).filter(User.email == user_email).first()
    
    # 2. Create Competition
    comp_id = str(uuid4())
    competition = Competition(
        id=comp_id,
        title="Moderation Test",
        slug=f"mod-test-{comp_id[:8]}",
        status="public",
        organizer_id=org_user.id
    )
    db_session.add(competition)
    db_session.commit()
    
    # 3. Create a Dummy Submission
    sub_id = str(uuid4())
    zip_path = f"uploads/{comp_id}/submissions/{norm_user.id}/test.zip"
    os.makedirs(os.path.dirname(zip_path), exist_ok=True)
    with open(zip_path, "wb") as f:
        f.write(b"dummy zip content")
        
    submission = Submission(
        id=sub_id,
        competition_id=comp_id,
        user_id=norm_user.id,
        zip_path=zip_path,
        moderation_status=ModerationStatus.ACTIVE
    )
    db_session.add(submission)
    db_session.commit()
    
    # 4. Try moderation as unauthorized user (Should FAIL)
    response = client.patch(
        f"/api/v1/submissions/{sub_id}/moderation",
        headers={"Authorization": f"Bearer {user_token}"},
        json={"moderation_status": "FLAGGED", "note": "bad behavior"}
    )
    assert response.status_code == 403
    
    # 5. Try moderation as organizer (Should PASS)
    response = client.patch(
        f"/api/v1/submissions/{sub_id}/moderation",
        headers={"Authorization": f"Bearer {org_token}"},
        json={"moderation_status": "FLAGGED", "note": "suspicious submission"}
    )
    assert response.status_code == 200
    assert response.json()["data"]["moderation_status"] == "FLAGGED"
    
    # 6. Check Download as organizer (Should PASS)
    response = client.get(
        f"/api/v1/submissions/{sub_id}/download",
        headers={"Authorization": f"Bearer {org_token}"}
    )
    assert response.status_code == 200
    assert response.content == b"dummy zip content"
    
    # 7. Check Download as unauthorized user (Should FAIL)
    response = client.get(
        f"/api/v1/submissions/{sub_id}/download",
        headers={"Authorization": f"Bearer {user_token}"}
    )
    assert response.status_code == 403
    
    # Cleanup
    if os.path.exists(zip_path):
        os.remove(zip_path)

def test_export_results(db_session: Session):
    org_token, org_email = get_auth_token(UserRole.ORGANIZER)
    org_user = db_session.query(User).filter(User.email == org_email).first()
    
    comp_id = str(uuid4())
    competition = Competition(
        id=comp_id,
        title="Export Test",
        slug=f"export-test-{comp_id[:8]}",
        status="public",
        organizer_id=org_user.id
    )
    db_session.add(competition)
    db_session.flush() # Ensure competition has ID in session
    
    # Add a user and a submission
    user_token, user_email = get_auth_token(UserRole.USER)
    user = db_session.query(User).filter(User.email == user_email).first()
    
    sub = Submission(
        id=str(uuid4()),
        competition_id=comp_id,
        user_id=user.id,
        zip_path="dummy",
        status="completed",
        current_score=0.95,
        moderation_status=ModerationStatus.ACTIVE
    )
    db_session.add(sub)
    db_session.commit()
    
    # 1. Export CSV
    response = client.get(
        f"/api/v1/competitions/{comp_id}/export?format=csv",
        headers={"Authorization": f"Bearer {org_token}"}
    )
    assert response.status_code == 200
    assert "text/csv" in response.headers["content-type"]
    assert f"results_export-test" in response.headers["content-disposition"]
    assert b"0.95" in response.content
    
    # 2. Export XLSX
    response = client.get(
        f"/api/v1/competitions/{comp_id}/export?format=xlsx",
        headers={"Authorization": f"Bearer {org_token}"}
    )
    assert response.status_code == 200
    assert "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" in response.headers["content-type"]
    assert len(response.content) > 0
