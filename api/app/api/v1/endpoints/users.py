from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core import deps
from app.core.deps import get_current_user, get_db
from app.core.responses import APIResponse, success_response
from app.models.user import User
from app.schemas.user import UserResponse, UserUpdate, UserStats
from app.schemas.competition import Competition
from app.services.user import UserService
from app.core.security import get_password_hash

router = APIRouter()

@router.get("/me", response_model=APIResponse[UserResponse])
def read_user_me(
    current_user: User = Depends(get_current_user),
) -> Any:
    """
    Get current user.
    """
    return success_response(data=current_user, message="Current user retrieved successfully")

@router.put("/me", response_model=APIResponse[UserResponse])
def update_user_me(
    *,
    db: Session = Depends(get_db),
    user_in: UserUpdate,
    current_user: User = Depends(get_current_user),
) -> Any:
    """
    Update current user.
    """
    if user_in.email and user_in.email != current_user.email:
        user = db.query(User).filter(User.email == user_in.email).first()
        if user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already exists",
            )
        current_user.email = user_in.email
    
    if user_in.full_name:
        current_user.full_name = user_in.full_name
    
    if user_in.password:
        current_user.hashed_password = get_password_hash(user_in.password)
        
    db.add(current_user)
    db.commit()
    db.refresh(current_user)
    return success_response(data=current_user, message="Profile updated successfully")

@router.get("/me/stats", response_model=APIResponse[UserStats])
def read_user_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Any:
    """
    Get current user stats.
    """
    stats = UserService.get_user_stats(db, current_user.id)
    return success_response(data=stats, message="User stats retrieved successfully")

@router.get("/me/competitions", response_model=APIResponse[List[Competition]])
def read_user_competitions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Any:
    """
    Get competitions that current user is enrolled in.
    """
    from app.models.participation import Participation
    participations = db.query(Participation).filter(Participation.user_id == current_user.id).all()
    comp_ids = [p.competition_id for p in participations]
    from app.models.competition import Competition
    competitions = db.query(Competition).filter(Competition.id.in_(comp_ids)).all()
    return success_response(data=competitions, message="User competitions retrieved successfully")
