import pytest
from sqlalchemy.orm import Session
from app.models.user import User
from app.models.competition import Competition
from app.services.competition import CompetitionService
from uuid import uuid4

def test_search_and_filter_competitions(db: Session):
    # Setup: Create competitions with different attributes
    uid = str(uuid4())[:8]
    comp1 = Competition(
        id=str(uuid4()),
        title=f"Computer Vision Master {uid}",
        slug=f"cv-master-{uid}",
        category="CV",
        prize_type="Cash",
        difficulty="Advanced",
        status="public"
    )
    comp2 = Competition(
        id=str(uuid4()),
        title=f"NLP Beginner Challenge {uid}",
        slug=f"nlp-beginner-{uid}",
        category="NLP",
        prize_type="Points",
        difficulty="Beginner",
        status="public"
    )
    db.add_all([comp1, comp2])
    db.commit()

    # Test Search: "Computer"
    results = CompetitionService.get_competitions(db, search="Computer")
    assert any(uid in c.title for c in results)
    
    # Test Filter: Category=NLP
    results = CompetitionService.get_competitions(db, category="NLP")
    assert all(r.category == "NLP" for r in results)

    # Test Filter: difficulty=Advanced
    results = CompetitionService.get_competitions(db, difficulty="Advanced")
    assert all(r.difficulty == "Advanced" for r in results)
    
    # Cleanup
    db.delete(comp1)
    db.delete(comp2)
    db.commit()
