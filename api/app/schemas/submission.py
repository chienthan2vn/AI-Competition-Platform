from typing import Optional, List
from pydantic import BaseModel, ConfigDict
from datetime import datetime
from app.models.submission import SubmissionStatus, ModerationStatus

class LogSchema(BaseModel):
    id: str
    log_type: str
    content: str
    timestamp: datetime
    
    model_config = ConfigDict(from_attributes=True)

class SubmissionBase(BaseModel):
    competition_id: str
    zip_path: str

class SubmissionCreate(BaseModel):
    competition_id: str
    zip_path: str

class SubmissionUpdate(BaseModel):
    status: Optional[SubmissionStatus] = None
    current_score: Optional[float] = None

class SubmissionModerationUpdate(BaseModel):
    moderation_status: ModerationStatus
    note: Optional[str] = None

class SubmissionResponse(BaseModel):
    id: str
    competition_id: str
    user_id: str
    status: SubmissionStatus
    moderation_status: Optional[ModerationStatus] = ModerationStatus.ACTIVE
    current_score: Optional[float] = None
    zip_path: str
    created_at: datetime
    updated_at: datetime
    
    model_config = ConfigDict(from_attributes=True)

class SubmissionDetail(SubmissionResponse):
    logs: List[LogSchema] = []
