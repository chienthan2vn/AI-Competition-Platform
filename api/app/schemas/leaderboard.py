from pydantic import BaseModel, ConfigDict
from datetime import datetime
from typing import Optional, List

class LeaderboardBase(BaseModel):
    rank: int
    score: float
    submission_count: int
    rank_change: int

class LeaderboardCreate(LeaderboardBase):
    competition_id: str
    user_id: str

class LeaderboardUpdate(BaseModel):
    rank: Optional[int] = None
    score: Optional[float] = None
    submission_count: Optional[int] = None
    rank_change: Optional[int] = None

class LeaderboardInDBBase(LeaderboardBase):
    id: str
    competition_id: str
    user_id: str
    updated_at: datetime
    
    model_config = ConfigDict(from_attributes=True)

class Leaderboard(LeaderboardInDBBase):
    username: Optional[str] = None # Added for convenience in API responses

class LeaderboardResponse(BaseModel):
    items: List[Leaderboard]
    total: int
