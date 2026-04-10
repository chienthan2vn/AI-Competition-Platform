from fastapi import APIRouter
from app.api.v1.endpoints import system, auth, users, admin, competitions, submissions, leaderboard

api_router = APIRouter()
api_router.include_router(system.router, prefix="/system", tags=["system"])
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(users.router, prefix="/users", tags=["users"])
api_router.include_router(admin.router, prefix="/admin", tags=["admin"])
api_router.include_router(competitions.router, prefix="/competitions", tags=["competitions"])
api_router.include_router(submissions.router, prefix="/submissions", tags=["submissions"])
api_router.include_router(leaderboard.router, prefix="/leaderboard", tags=["leaderboard"])
