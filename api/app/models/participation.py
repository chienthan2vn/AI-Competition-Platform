from sqlalchemy import Column, String, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
import enum
from app.db.base_class import Base

class ParticipationStatus(str, enum.Enum):
    ACTIVE = "active"
    RESIGNED = "resigned"
    FINISHED = "finished"

class Participation(Base):
    id = Column(String, primary_key=True, index=True)
    user_id = Column(String, ForeignKey("user.id"), nullable=False)
    competition_id = Column(String, ForeignKey("competition.id"), nullable=False)
    status = Column(String, default=ParticipationStatus.ACTIVE)
    enrolled_at = Column(DateTime, default=datetime.utcnow)
    
    user = relationship("User", backref="participations")
    competition = relationship("Competition", back_populates="participations")
