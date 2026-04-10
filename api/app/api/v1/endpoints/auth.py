from uuid import uuid4
from typing import Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core import security, jwt
from app.core.responses import APIResponse, success_response
from app.db.session import get_db
from app.models.user import User, UserRole
from app.schemas.user import UserCreate, UserLogin, UserResponse

router = APIRouter()

@router.post("/register", response_model=APIResponse[UserResponse])
def register(
    *,
    db: Session = Depends(get_db),
    user_in: UserCreate
) -> Any:
    """
    Register a new user.
    """
    user = db.query(User).filter(User.email == user_in.email).first()
    if user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The user with this email already exists in the system",
        )
    user = db.query(User).filter(User.username == user_in.username).first()
    if user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The user with this username already exists in the system",
        )
    
    db_obj = User(
        id=str(uuid4()),
        email=user_in.email,
        username=user_in.username,
        hashed_password=security.get_password_hash(user_in.password),
        full_name=user_in.full_name,
        role=UserRole.USER, # Default role
    )
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return success_response(data=db_obj, message="User registered successfully")

@router.post("/login", response_model=APIResponse[dict])
def login(
    db: Session = Depends(get_db),
    user_in: UserLogin = None
) -> Any:
    """
    Login to retrieve an access token.
    """
    if not user_in:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Missing login credentials",
        )
        
    user = db.query(User).filter(User.email == user_in.email).first()
    if not user or not security.verify_password(user_in.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
        )
    elif not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Inactive user",
        )
    
    from datetime import datetime
    user.last_active_at = datetime.utcnow()
    db.commit()
    
    access_token = jwt.create_access_token(subject=user.id)
    return success_response(
        data={
            "access_token": access_token,
            "token_type": "bearer",
            "user": UserResponse.model_validate(user).model_dump()
        },
        message="Login successful"
    )
