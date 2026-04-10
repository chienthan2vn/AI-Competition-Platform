from pydantic import BaseModel
from typing import List, Dict, Any, Optional

class DashboardStats(BaseModel):
    total_users: int
    active_users: int # DAU proxy
    total_competitions: int
    active_competitions: int
    submission_success_rate: float
    infrastructure_health: str = "Healthy"
    recent_registrations: List[Dict[str, Any]] # For trends
    recent_submissions: List[Dict[str, Any]] # For health view
