from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text
import redis
from app.db.session import get_db
from app.core.config import settings
from app.core.responses import success_response, error_response

router = APIRouter()

@router.get("/health")
async def health_check(db: Session = Depends(get_db)):
    health_status = {
        "database": "unhealthy",
        "redis": "unhealthy"
    }
    
    # Check Database
    try:
        db.execute(text("SELECT 1"))
        health_status["database"] = "healthy"
    except Exception as e:
        health_status["database"] = f"unhealthy: {str(e)}"

    # Check Redis
    try:
        r = redis.from_url(settings.REDIS_URL)
        if r.ping():
            health_status["redis"] = "healthy"
    except Exception as e:
        health_status["redis"] = f"unhealthy: {str(e)}"

    if all(v == "healthy" for v in health_status.values()):
        return success_response(data=health_status, message="System is healthy")
    else:
        return error_response(message="System is degraded", errors=health_status)

@router.get("/status")
async def system_status():
    return success_response(data={"status": "online", "version": "0.1.0"})
