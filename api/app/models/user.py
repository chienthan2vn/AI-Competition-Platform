from sqlalchemy import Column, String, Boolean, Enum, DateTime
import enum
from datetime import datetime
from app.db.base_class import Base

class UserRole(str, enum.Enum):
    SUPER_ADMIN = "super_admin"
    ORGANIZER = "organizer"
    USER = "user"

class User(Base):
    id = Column(String, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String)
    role = Column(String, default=UserRole.USER)
    is_active = Column(Boolean, default=True)
    last_active_at = Column(DateTime, default=datetime.utcnow)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
