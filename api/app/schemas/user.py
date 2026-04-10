from typing import Optional, List
from pydantic import BaseModel, EmailStr, ConfigDict
from app.models.user import UserRole

class UserBase(BaseModel):
    email: Optional[EmailStr] = None
    username: Optional[str] = None
    full_name: Optional[str] = None
    is_active: Optional[bool] = True

class UserCreate(BaseModel):
    email: EmailStr
    username: str
    password: str
    full_name: Optional[str] = None

class UserUpdate(UserBase):
    password: Optional[str] = None

class UserResponse(UserBase):
    id: str
    role: UserRole

    model_config = ConfigDict(from_attributes=True)

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserStats(BaseModel):
    competition_count: int
    submission_count: int
    total_points: float
    average_rank: Optional[float] = None

class UserBatchDelete(BaseModel):
    user_ids: List[str]

class UserResetPassword(BaseModel):
    new_password: str

class UserPromote(BaseModel):
    role: UserRole
