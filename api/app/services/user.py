from sqlalchemy.orm import Session
from sqlalchemy import func
from app.models.participation import Participation
from app.schemas.user import UserStats

class UserService:
    @staticmethod
    def get_user_stats(db: Session, user_id: str) -> UserStats:
        # Count competitions joined
        comp_count = db.query(Participation).filter(Participation.user_id == user_id).count()
        
        # Placeholder for other stats until Track 5/6
        return UserStats(
            competition_count=comp_count,
            submission_count=0,
            total_points=0.0,
            average_rank=None
        )
