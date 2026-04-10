import pytest
from sqlalchemy.orm import Session
from app.services.score_service import ScoreService
from app.models.submission import Submission, SubmissionStatus
from app.models.competition import Competition
from app.models.user import User
import uuid
from datetime import datetime, timedelta

def create_mock_user(db: Session, email: str):
    uid = str(uuid.uuid4())[:8]
    username = f"{email.split('@')[0]}_{uid}"
    unique_email = f"{uid}_{email}"
    user = User(id=str(uuid.uuid4()), username=username, email=unique_email, hashed_password="hashed_password", is_active=True)
    db.add(user)
    db.commit()
    db.refresh(user)
    return user

def create_mock_competition(db: Session, title: str):
    uid = str(uuid.uuid4())[:8]
    comp = Competition(
        id=str(uuid.uuid4()),
        title=title,
        slug=f"{title.lower().replace(' ', '-')}-{uid}",
        status="public"
    )
    db.add(comp)
    db.commit()
    db.refresh(comp)
    return comp

def create_mock_submission(db: Session, comp_id: str, user_id: str, score: float, created_at: datetime, private_score: float = None):
    sub = Submission(
        id=str(uuid.uuid4()),
        competition_id=comp_id,
        user_id=user_id,
        current_score=score,
        public_score=score,
        private_score=private_score if private_score is not None else score,
        status=SubmissionStatus.COMPLETED,
        zip_path="mock.zip",
        created_at=created_at
    )
    db.add(sub)
    db.commit()
    db.refresh(sub)
    return sub

def test_calculate_leaderboard_best_score(db: Session):
    comp = create_mock_competition(db, "Leaderboard Test Best")
    user1 = create_mock_user(db, "user1@test.com")
    user2 = create_mock_user(db, "user2@test.com")
    
    now = datetime.utcnow()
    
    # User 1: Two submissions, best public is 0.8
    create_mock_submission(db, comp.id, user1.id, 0.5, now - timedelta(hours=2))
    create_mock_submission(db, comp.id, user1.id, 0.8, now - timedelta(hours=1))
    
    # User 2: One submission, score 0.7
    create_mock_submission(db, comp.id, user2.id, 0.7, now)
    
    leaderboard = ScoreService.calculate_leaderboard(db, comp.id, mode="best", score_type="public")
    
    assert len(leaderboard) == 2
    assert leaderboard[0]["user_id"] == user1.id
    assert leaderboard[0]["score"] == 0.8
    assert leaderboard[0]["rank"] == 1
    
    assert leaderboard[1]["user_id"] == user2.id
    assert leaderboard[1]["score"] == 0.7
    assert leaderboard[1]["rank"] == 2

def test_calculate_leaderboard_latest_score(db: Session):
    comp = create_mock_competition(db, "Leaderboard Test Latest")
    user1 = create_mock_user(db, "user1_latest@test.com")
    
    now = datetime.utcnow()
    
    # User 1: Latest is 0.1, Best was 0.9
    create_mock_submission(db, comp.id, user1.id, 0.9, now - timedelta(hours=1))
    create_mock_submission(db, comp.id, user1.id, 0.1, now)
    
    leaderboard = ScoreService.calculate_leaderboard(db, comp.id, mode="latest", score_type="public")
    
    assert len(leaderboard) == 1
    assert leaderboard[0]["user_id"] == user1.id
    assert leaderboard[0]["score"] == 0.1

def test_calculate_leaderboard_public_vs_private(db: Session):
    comp = create_mock_competition(db, "Public vs Private")
    user1 = create_mock_user(db, "user_p@test.com")
    
    now = datetime.utcnow()
    
    # Submission 1: Public 0.5, Private 0.9
    create_mock_submission(db, comp.id, user1.id, 0.5, now - timedelta(hours=1), private_score=0.9)
    # Submission 2: Public 0.8, Private 0.1
    create_mock_submission(db, comp.id, user1.id, 0.8, now, private_score=0.1)
    
    # In "best" mode:
    # Public leaderboard should pick Sub 2 (0.8)
    pub_leaderboard = ScoreService.calculate_leaderboard(db, comp.id, mode="best", score_type="public")
    assert pub_leaderboard[0]["score"] == 0.8
    
    # Private leaderboard should pick Sub 1 (0.9)
    priv_leaderboard = ScoreService.calculate_leaderboard(db, comp.id, mode="best", score_type="private")
    assert priv_leaderboard[0]["score"] == 0.9

def test_calculate_leaderboard_tie_breaking(db: Session):
    comp = create_mock_competition(db, "Leaderboard Test Tie")
    user1 = create_mock_user(db, "tie1@test.com")
    user2 = create_mock_user(db, "tie2@test.com")
    
    now = datetime.utcnow()
    
    # Both have 0.8, User 2 was earlier
    create_mock_submission(db, comp.id, user1.id, 0.8, now)
    create_mock_submission(db, comp.id, user2.id, 0.8, now - timedelta(hours=1))
    
    leaderboard = ScoreService.calculate_leaderboard(db, comp.id, mode="best")
    
    assert leaderboard[0]["user_id"] == user2.id
    assert leaderboard[1]["user_id"] == user1.id
