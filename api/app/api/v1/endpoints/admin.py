from typing import List, Any
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from app.core import deps
from app.core.deps import RoleChecker, get_db
from app.core.responses import APIResponse, success_response, error_response
from app.models.user import User, UserRole
from app.models.competition import Competition
from app.models.participation import Participation
from app.models.submission import Submission, SubmissionStatus
from app.schemas.user import UserResponse, UserBatchDelete, UserResetPassword, UserPromote
from app.schemas.competition import CompetitionStatusUpdate
from app.schemas.admin import DashboardStats
from app.core.security import get_password_hash
from app.worker.leaderboard_refresh import refresh_leaderboard

router = APIRouter()

@router.get("/status", dependencies=[Depends(RoleChecker([UserRole.SUPER_ADMIN]))])
def read_admin_status():
    """
    Get admin status (Super Admin only).
    """
    return success_response(message="Welcome, Super Admin. System is operational.")

@router.get("/stats/dashboard", response_model=APIResponse[DashboardStats])
def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker([UserRole.SUPER_ADMIN]))
) -> Any:
    """
    Get detailed dashboard metrics (Super Admin only).
    """
    now = datetime.utcnow()
    last_24h = now - timedelta(days=1)
    
    # 1. Total users and DAU
    total_users = db.query(User).count()
    dau = db.query(User).filter(User.last_active_at >= last_24h).count()
    
    # 2. Competitions
    total_comps = db.query(Competition).count()
    active_comps = db.query(Competition).filter(Competition.status == "active").count()
    
    # 3. Submission Health
    total_subs = db.query(Submission).count()
    success_subs = db.query(Submission).filter(Submission.status == SubmissionStatus.COMPLETED).count()
    success_rate = (success_subs / total_subs * 100) if total_subs > 0 else 100.0
    
    # 4. Recent Registrations (Last 7 days)
    last_7d = now - timedelta(days=7)
    recent_regs = db.query(User).filter(User.created_at >= last_7d).order_by(User.created_at.desc()).all()
    recent_reg_data = [{"date": u.created_at.isoformat(), "count": 1} for u in recent_regs] # Simple aggregation for chart
    
    # 5. Recent Submissions
    recent_subs = db.query(Submission).order_by(Submission.created_at.desc()).limit(10).all()
    recent_sub_data = [
        {
            "id": s.id, 
            "status": s.status, 
            "user": s.user.username, 
            "competition_title": s.competition.title,
            "competition_slug": s.competition.slug,
            "time": s.created_at.isoformat()
        }
        for s in recent_subs
    ]

    return success_response(data={
        "total_users": total_users,
        "active_users": dau,
        "total_competitions": total_comps,
        "active_competitions": active_comps,
        "submission_success_rate": round(success_rate, 2),
        "infrastructure_health": "Healthy", # This would come from a heart-beat service
        "recent_registrations": recent_reg_data,
        "recent_submissions": recent_sub_data
    })

@router.get("/users", response_model=APIResponse[List[UserResponse]])
def list_users(
    db: Session = Depends(get_db),
    skip: int = 0,
    limit: int = 100,
    current_user: User = Depends(RoleChecker([UserRole.SUPER_ADMIN]))
) -> Any:
    """
    List all users (Super Admin only).
    """
    users = db.query(User).offset(skip).limit(limit).all()
    return success_response(data=users, message="Users retrieved successfully")

@router.patch("/users/{user_id}/reset-password", dependencies=[Depends(RoleChecker([UserRole.SUPER_ADMIN]))])
def reset_user_password(
    user_id: str,
    payload: UserResetPassword,
    db: Session = Depends(get_db)
) -> Any:
    """
    Force reset a user's password (Super Admin only).
    """
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        return error_response(message="User not found")
    
    user.hashed_password = get_password_hash(payload.new_password)
    db.commit()
    return success_response(message=f"Password for user {user.username} reset successfully")

@router.delete("/users", dependencies=[Depends(RoleChecker([UserRole.SUPER_ADMIN]))])
def batch_delete_users(
    payload: UserBatchDelete,
    db: Session = Depends(get_db)
) -> Any:
    """
    Batch delete users (Super Admin only).
    """
    deleted_count = db.query(User).filter(User.id.in_(payload.user_ids)).delete(synchronize_session=False)
    db.commit()
    return success_response(message=f"Successfully deleted {deleted_count} users")

@router.post("/users/{user_id}/promote", dependencies=[Depends(RoleChecker([UserRole.SUPER_ADMIN]))])
def promote_user(
    user_id: str,
    payload: UserPromote,
    db: Session = Depends(get_db)
) -> Any:
    """
    Promote or demote a user's role (Super Admin only).
    """
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        return error_response(message="User not found")
    
    user.role = payload.role
    db.commit()
    return success_response(message=f"User {user.username} now has role {payload.role}")

@router.post("/competitions/{competition_id}/toggle-status", dependencies=[Depends(RoleChecker([UserRole.SUPER_ADMIN]))])
def toggle_competition_status(
    competition_id: str,
    payload: CompetitionStatusUpdate,
    db: Session = Depends(get_db)
) -> Any:
    """
    Toggle competition status (draft, active, finished) (Super Admin only).
    """
    competition = db.query(Competition).filter(Competition.id == competition_id).first()
    if not competition:
        return error_response(message="Competition not found")
    
    competition.status = payload.status
    db.commit()
    return success_response(message=f"Competition '{competition.title}' status updated to {payload.status}")

@router.post("/competitions/{competition_id}/force-refresh-leaderboard", dependencies=[Depends(RoleChecker([UserRole.SUPER_ADMIN]))])
def force_refresh_leaderboard(
    competition_id: str,
    db: Session = Depends(get_db)
) -> Any:
    """
    Force a leaderboard refresh for any competition (Super Admin only).
    """
    competition = db.query(Competition).filter(Competition.id == competition_id).first()
    if not competition:
        return error_response(message="Competition not found")
    
    refresh_leaderboard(db, competition_id)
    db.commit()
    return success_response(message=f"Leaderboard for '{competition.title}' refreshed successfully")

@router.get("/competitions", response_model=APIResponse[List[Any]]) # Use Any for now to allow participant_count
def list_all_competitions(
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker([UserRole.SUPER_ADMIN]))
) -> Any:
    """
    List all platform competitions with participant counts (Super Admin only).
    """
    from sqlalchemy import func
    # Subquery for participant count
    count_subquery = db.query(
        Participation.competition_id, 
        func.count(Participation.id).label("count")
    ).group_by(Participation.competition_id).subquery()
    
    # Query competitions joined with counts
    comps_with_counts = db.query(
        Competition, 
        func.coalesce(count_subquery.c.count, 0).label("participant_count")
    ).outerjoin(count_subquery, Competition.id == count_subquery.c.competition_id).all()
    
    # Format response
    result = []
    for comp, count in comps_with_counts:
        # Create a dict that matches the Competition schema plus the count
        comp_dict = {c.name: getattr(comp, c.name) for c in comp.__table__.columns}
        comp_dict["participant_count"] = count
        result.append(comp_dict)
        
    return success_response(data=result)

@router.delete("/competitions/{competition_id}", dependencies=[Depends(RoleChecker([UserRole.SUPER_ADMIN]))])
def delete_competition(
    competition_id: str,
    db: Session = Depends(get_db)
) -> Any:
    """
    Delete a competition (Super Admin only).
    """
    competition = db.query(Competition).filter(Competition.id == competition_id).first()
    if not competition:
        return error_response(message="Competition not found")
    
    db.delete(competition)
    db.commit()
    return success_response(message=f"Competition '{competition.title}' deleted successfully")
