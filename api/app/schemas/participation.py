from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class ParticipationBase(BaseModel):
    user_id: str
    competition_id: str
    status: Optional[str] = "active"

class ParticipationCreate(ParticipationBase):
    pass

class Participation(ParticipationBase):
    id: str
    enrolled_at: datetime

    class Config:
        from_attributes = True
