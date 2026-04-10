from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
from app.core import deps
from app.core.responses import success_response, APIResponse
from app.models.user import User, UserRole
from app.models.competition import Competition
from app.models.leaderboard import Leaderboard as LeaderboardModel
from app.schemas.leaderboard import LeaderboardResponse, Leaderboard
from app.services.competition import CompetitionService
from app.worker.leaderboard_refresh import refresh_leaderboard

router = APIRouter()

@router.get("/{competition_id}/public", response_model=APIResponse[LeaderboardResponse])
def get_public_leaderboard(
    competition_id: str,
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(deps.get_db)
):
    """
    Get the public leaderboard for a competition.
    Calculated using a subset of test data.
    """
    competition = CompetitionService.get_competition_by_id(db, competition_id)
    if not competition:
        raise HTTPException(status_code=404, detail="Competition not found")
    
    # We use the Leaderboard cache table.
    # Note: We currently don't separate cache records by public/private in the table itself
    # as the background worker overwrites it based on mode.
    # TODO: In a more advanced setup, the Leaderboard model should have a `score_type` field.
    # For now, we assume the cache is the PUBLIC one during competition.
    
    query = db.query(LeaderboardModel).filter(LeaderboardModel.competition_id == competition_id)
    total = query.count()
    items = query.order_by(LeaderboardModel.rank.asc()).offset(skip).limit(limit).all()
    
    return success_response(
        data={"items": items, "total": total},
        message="Public leaderboard retrieved successfully"
    )

@router.get("/{competition_id}/private", response_model=APIResponse[LeaderboardResponse])
def get_private_leaderboard(
    competition_id: str,
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(deps.get_db),
    current_user: Optional[User] = Depends(deps.get_current_user_optional)
):
    """
    Get the private leaderboard (final rankings).
    Only available after the competition has ended.
    """
    competition = CompetitionService.get_competition_by_id(db, competition_id)
    if not competition:
        raise HTTPException(status_code=404, detail="Competition not found")
    
    now = datetime.utcnow()
    is_closed = competition.end_date and now > competition.end_date
    is_privileged = current_user and current_user.role in [UserRole.SUPER_ADMIN, UserRole.ORGANIZER]
    
    if not is_closed and not is_privileged:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, 
            detail="Private leaderboard is only available after competition ends."
        )

    # In a real implementation, we would either:
    # 1. Fetch from a separate cache (Leaderboard model needs `type` field)
    # 2. Calculate on the fly (slow for large datasets)
    
    # For now, let's assume we recalculate for private if it's closed.
    # Ideally, the refresh worker handles both.
    
    # Let's use the ScoreService directly for private if requested, 
    # as it's typically requested less frequently and only at the end.
    from app.services.score_service import ScoreService
    
    # Get mode from config
    mode = "best"
    if competition.config and isinstance(competition.config, dict):
        mode = competition.config.get("leaderboard_mode", "best")
        
    results = ScoreService.calculate_leaderboard(db, competition_id, mode=mode, score_type="private")
    
    total = len(results)
    paged_results = results[skip : skip + limit]
    
    return success_response(
        data={"items": paged_results, "total": total},
        message="Private leaderboard retrieved successfully"
    )

@router.post("/{competition_id}/refresh", response_model=APIResponse[None])
def trigger_refresh(
    competition_id: str,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
):
    """
    Manually trigger a leaderboard refresh.
    Only available to admins or organizers.
    """
    if current_user.role not in [UserRole.SUPER_ADMIN, UserRole.ORGANIZER]:
        raise HTTPException(status_code=403, detail="Only organizers can trigger refresh")
        
    refresh_leaderboard(db, competition_id)
    db.commit()
    
    return success_response(data=None, message="Leaderboard refresh triggered successfully")
