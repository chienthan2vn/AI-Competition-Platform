import uuid
from sqlalchemy.orm import Session
from app.db.session import SessionLocal
from app.models.competition import Competition
from app.models.leaderboard import Leaderboard
from app.services.score_service import ScoreService
import logging

logger = logging.getLogger(__name__)

def refresh_all_leaderboards():
    db = SessionLocal()
    try:
        competitions = db.query(Competition).filter(Competition.status != "draft").all()
        for comp in competitions:
            logger.info(f"Refreshing leaderboard for {comp.title} ({comp.id})")
            refresh_leaderboard(db, comp.id)
        db.commit()
    except Exception as e:
        logger.error(f"Error refreshing leaderboards: {e}")
        db.rollback()
    finally:
        db.close()

def refresh_leaderboard(db: Session, competition_id: str):
    # 1. Get current cached leaderboard
    old_rows = db.query(Leaderboard).filter(Leaderboard.competition_id == competition_id).all()
    old_ranks = {row.user_id: row.rank for row in old_rows}
    
    # 2. Calculate new rankings
    # We should get mode from competition config eventually
    mode = "best"
    comp = db.query(Competition).filter(Competition.id == competition_id).first()
    if comp and comp.config and isinstance(comp.config, dict):
        mode = comp.config.get("leaderboard_mode", "best")
        
    new_data = ScoreService.calculate_leaderboard(db, competition_id, mode=mode)
    
    # 3. Update cache
    # To keep it simple, we delete old and insert new, or update existing.
    # Updating existing is better to preserve IDs if needed, but delete/insert is cleaner for "rankings".
    # However, to calculate rank_change, we need to compare.
    
    # Delete old rows that are no longer in top rankings (if needed)
    # Actually, we can just clear and rewrite, but we need the rank_change.
    
    new_user_ids = [d["user_id"] for d in new_data]
    
    # Update existing or create new
    for data in new_data:
        user_id = data["user_id"]
        old_rank = old_ranks.get(user_id)
        
        rank_change = 0
        if old_rank:
            rank_change = old_rank - data["rank"] # + means improved (e.g. 5 -> 3 = +2)
        
        db_row = db.query(Leaderboard).filter(
            Leaderboard.competition_id == competition_id,
            Leaderboard.user_id == user_id
        ).first()
        
        if db_row:
            db_row.rank = data["rank"]
            db_row.score = data["score"]
            db_row.submission_count = data["submission_count"]
            db_row.rank_change = rank_change
        else:
            db_row = Leaderboard(
                id=str(uuid.uuid4()),
                competition_id=competition_id,
                user_id=user_id,
                rank=data["rank"],
                score=data["score"],
                submission_count=data["submission_count"],
                rank_change=rank_change
            )
            db.add(db_row)
            
    # Remove users who dropped out of leaderboard (if any)
    for user_id in old_ranks:
        if user_id not in new_user_ids:
            db.query(Leaderboard).filter(
                Leaderboard.competition_id == competition_id,
                Leaderboard.user_id == user_id
            ).delete()

if __name__ == "__main__":
    refresh_all_leaderboards()
