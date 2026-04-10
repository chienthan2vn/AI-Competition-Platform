import pytest
from sqlalchemy.orm import Session
from app.models.participation import Participation, ParticipationStatus
from app.models.user import User
from app.models.competition import Competition
from uuid import uuid4

def test_create_participation(db: Session):
    # Setup: Create a user and a competition
    user_id = str(uuid4())
    user = User(
        id=user_id,
        username=f"user_{user_id[:8]}",
        email=f"user_{user_id[:8]}@example.com",
        hashed_password="hashed_password",
    )
    db.add(user)
    
    comp_id = str(uuid4())
    comp = Competition(
        id=comp_id,
        title="Test Competition",
        slug=f"test-comp-{comp_id[:8]}",
    )
    db.add(comp)
    db.commit()
    
    # Test: Create participation
    participation = Participation(
        id=str(uuid4()),
        user_id=user.id,
        competition_id=comp.id,
        status=ParticipationStatus.ACTIVE
    )
    db.add(participation)
    db.commit()
    db.refresh(participation)
    
    assert participation.user_id == user.id
    assert participation.competition_id == comp.id
    assert participation.status == ParticipationStatus.ACTIVE
    assert participation.user.username == user.username
    assert participation.competition.title == comp.title
