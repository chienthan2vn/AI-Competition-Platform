from sqlalchemy import Column, String, DateTime, ForeignKey, Text, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
from app.db.base_class import Base

class AuditLog(Base):
    id = Column(String, primary_key=True, index=True)
    user_id = Column(String, ForeignKey("user.id"), nullable=False) # The person performing the action
    
    action = Column(String, nullable=False) # e.g., "flag_submission", "disqualify_submission", "remove_member"
    target_type = Column(String, nullable=False) # e.g., "submission", "competition"
    target_id = Column(String, nullable=False)
    
    details = Column(JSON, nullable=True) # Any additional context
    timestamp = Column(DateTime, default=datetime.utcnow)
    
    user = relationship("User")
