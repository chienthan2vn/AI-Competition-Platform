from pydantic import BaseModel
from typing import Optional, Dict, Any
from datetime import datetime

class CompetitionBase(BaseModel):
    title: str
    description: Optional[str] = None
    short_description: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    status: Optional[str] = "draft"
    category: Optional[str] = "CV"
    prize_type: Optional[str] = "Points"
    difficulty: Optional[str] = "Beginner"
    is_private: Optional[bool] = False
    config: Optional[Dict[str, Any]] = {}

class CompetitionCreate(CompetitionBase):
    slug: str

class CompetitionUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    short_description: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    status: Optional[str] = None
    category: Optional[str] = None
    prize_type: Optional[str] = None
    difficulty: Optional[str] = None
    is_private: Optional[bool] = None
    config: Optional[Dict[str, Any]] = None

class CompetitionInDB(CompetitionBase):
    id: str
    slug: str
    organizer_id: Optional[str] = None
    banner_image: Optional[str] = None
    dataset_path: Optional[str] = None
    metric_script_path: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    participant_count: Optional[int] = 0
    has_train_data: Optional[bool] = False

    class Config:
        from_attributes = True

class Competition(CompetitionInDB):
    is_participant: Optional[bool] = None

class CompetitionStatusUpdate(BaseModel):
    status: str

