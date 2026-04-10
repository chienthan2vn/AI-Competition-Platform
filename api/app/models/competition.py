from sqlalchemy import Column, String, DateTime, ForeignKey, Text, JSON, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime
from app.db.base_class import Base

class Competition(Base):
    id = Column(String, primary_key=True, index=True)
    title = Column(String, index=True, nullable=False)
    slug = Column(String, unique=True, index=True, nullable=False)
    description = Column(Text)
    short_description = Column(String, nullable=True)
    start_date = Column(DateTime, default=datetime.utcnow)
    end_date = Column(DateTime)
    status = Column(String, default="draft")  # draft, active, finished
    is_private = Column(Boolean, default=False) # True = Invite-only
    
    category = Column(String, index=True, default="CV")
    prize_type = Column(String, index=True, default="Points")
    difficulty = Column(String, index=True, default="Beginner")
    
    banner_image = Column(String, nullable=True)
    dataset_path = Column(String, nullable=True)
    metric_script_path = Column(String, nullable=True)
    
    config = Column(JSON, default={})
    
    organizer_id = Column(String, ForeignKey("user.id"))
    organizer = relationship("User", backref="organized_competitions")
    
    # Cascade relationships to ensure data integrity when deleting a competition
    participations = relationship("Participation", back_populates="competition", cascade="all, delete-orphan")
    submissions = relationship("Submission", back_populates="competition", cascade="all, delete-orphan")
    leaderboard_entries = relationship("Leaderboard", back_populates="competition", cascade="all, delete-orphan")
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
