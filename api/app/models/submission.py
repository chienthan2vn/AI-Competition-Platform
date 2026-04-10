from sqlalchemy import Column, String, DateTime, ForeignKey, Float, Enum as SQLEnum
from sqlalchemy.orm import relationship
from datetime import datetime
import enum
from app.db.base_class import Base

class SubmissionStatus(str, enum.Enum):
    QUEUED = "queued"
    RUNNING = "running"
    SCORING = "scoring"
    COMPLETED = "completed"
    FAILED = "failed"

class ModerationStatus(str, enum.Enum):
    ACTIVE = "ACTIVE"
    FLAGGED = "FLAGGED"
    DISQUALIFIED = "DISQUALIFIED"

class Submission(Base):
    id = Column(String, primary_key=True, index=True)
    competition_id = Column(String, ForeignKey("competition.id"), nullable=False)
    user_id = Column(String, ForeignKey("user.id"), nullable=False)
    
    status = Column(SQLEnum(SubmissionStatus), default=SubmissionStatus.QUEUED)
    moderation_status = Column(SQLEnum(ModerationStatus), default=ModerationStatus.ACTIVE)
    
    current_score = Column(Float, nullable=True) # Usually mapping to public_score during contest
    public_score = Column(Float, nullable=True)
    private_score = Column(Float, nullable=True)
    zip_path = Column(String, nullable=False)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    competition = relationship("Competition", back_populates="submissions")
    user = relationship("User")
    
    # Cascade logs when submission is deleted
    logs = relationship("SubmissionLog", back_populates="submission", cascade="all, delete-orphan")
