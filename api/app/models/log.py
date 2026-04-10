from sqlalchemy import Column, String, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from datetime import datetime
from app.db.base_class import Base

class SubmissionLog(Base):
    id = Column(String, primary_key=True, index=True)
    submission_id = Column(String, ForeignKey("submission.id"), nullable=False)
    
    log_type = Column(String, default="stdout")  # stdout, stderr, system
    content = Column(Text, nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow)
    
    submission = relationship("Submission", back_populates="logs")
