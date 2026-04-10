import pytest
import io
import zipfile
import os
from uuid import uuid4
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session
from app.main import app
from app.models.user import User
from app.models.competition import Competition
from app.services.competition import CompetitionService
from app.db.session import SessionLocal

client = TestClient(app)

@pytest.fixture
def db_session():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def get_auth_token():
    suffix = str(uuid4())[:8]
    email = f"submit_{suffix}@example.com"
    username = f"submit_{suffix}"
    password = "testpassword"
    
    # Register
    client.post(
        "/api/v1/auth/register",
        json={"email": email, "username": username, "password": password, "full_name": "Submitter"}
    )
    
    # Login
    resp = client.post(
        "/api/v1/auth/login",
        json={"email": email, "password": password}
    )
    return resp.json()["data"]["access_token"], email

def test_submission_pipeline_api(db_session: Session):
    token, email = get_auth_token()
    headers = {"Authorization": f"Bearer {token}"}
    user = db_session.query(User).filter(User.email == email).first()
    
    # 1. Create a competition
    comp_id = str(uuid4())
    
    # Create dummy dataset and metric zip/py
    dataset_path = f"uploads/{comp_id}/dataset.zip"
    metric_path = f"uploads/{comp_id}/metric.py"
    os.makedirs(os.path.dirname(dataset_path), exist_ok=True)
    
    with zipfile.ZipFile(dataset_path, "w") as z:
        z.writestr("test/public/data.txt", "data")
        z.writestr("test/private/data.txt", "data")
        
    with open(metric_path, "w") as f:
        f.write("""
import json
if __name__ == "__main__":
    print(json.dumps({"score": 0.9}))
""")


    competition = Competition(
        id=comp_id,
        title="Submission Test",
        slug=f"sub-test-{comp_id[:8]}",
        status="public",
        organizer_id=user.id,
        dataset_path=dataset_path,
        metric_script_path=metric_path
    )
    db_session.add(competition)
    db_session.commit()

    
    # 2. Check submission without enrollment (Should FAIL)
    zip_buffer = io.BytesIO()
    with zipfile.ZipFile(zip_buffer, "a", zipfile.ZIP_DEFLATED, False) as zip_file:
        zip_file.writestr("model.py", "print('hello')")
    zip_buffer.seek(0)
    
    response = client.post(
        f"/api/v1/submissions/{comp_id}/submit",
        headers=headers,
        files={"file": ("model.zip", zip_buffer, "application/zip")}
    )
    assert response.status_code == 403
    assert "must be enrolled" in response.json()["message"]

    
    # 3. Enroll
    CompetitionService.enroll_user(db_session, comp_id, user.id)
    
    # 4. Submit with enrollment (Should PASS)
    zip_buffer.seek(0)
    response = client.post(
        f"/api/v1/submissions/{comp_id}/submit",
        headers=headers,
        files={"file": ("model.zip", zip_buffer, "application/zip")}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["message"] == "Submission received and queued for grading."
    
    sub_id = data["data"]["id"]
    
    # 5. Check detail
    response = client.get(
        f"/api/v1/submissions/{sub_id}",
        headers=headers
    )
    assert response.status_code == 200
    # 5. Check detail with polling for background task completion
    import time
    max_retries = 20
    status = "queued"
    final_data = {}
    for _ in range(max_retries):
        response = client.get(
            f"/api/v1/submissions/{sub_id}",
            headers=headers
        )
        assert response.status_code == 200
        final_data = response.json()["data"]
        status = final_data["status"]
        if status == "completed" or status == "failed":
            break
        time.sleep(1)
    
    assert status == "completed"
    assert final_data["current_score"] == 0.9
    
    # 6. Check logs (should have entries)
    assert len(final_data["logs"]) > 0
    log_contents = [l["content"] for l in final_data["logs"]]
    assert any("Starting grading container" in c for c in log_contents)
    assert any("Initializing environment" in c for c in log_contents)
    assert any("Running scoring script" in c for c in log_contents)


    
    # Cleanup (Optional)
    if "zip_path" in data["data"]:
        path = data["data"]["zip_path"]
        if os.path.exists(path):
            os.remove(path)
