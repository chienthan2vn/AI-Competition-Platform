from sqlalchemy import Column, String, DateTime, ForeignKey, Float, Integer
from sqlalchemy.orm import relationship
from datetime import datetime
from app.db.base_class import Base

class Leaderboard(Base):
    id = Column(String, primary_key=True, index=True)
    competition_id = Column(String, ForeignKey("competition.id"), nullable=False)
    user_id = Column(String, ForeignKey("user.id"), nullable=False)
    
    rank = Column(Integer, nullable=False)
    score = Column(Float, nullable=False)
    submission_count = Column(Integer, default=0)
    rank_change = Column(Integer, default=0)
    
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    competition = relationship("Competition", back_populates="leaderboard_entries")
    user = relationship("User")
