from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status, BackgroundTasks, WebSocket, WebSocketDisconnect
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from typing import List, Optional
import os
from app.core import deps
from app.core.responses import success_response, APIResponse
from app.models.user import User, UserRole
from app.schemas.submission import SubmissionResponse, SubmissionDetail, SubmissionUpdate, SubmissionModerationUpdate
from app.models.submission import Submission as SubmissionModel, ModerationStatus
from app.services.submission import SubmissionService
from app.services.competition import CompetitionService
from app.services.grading import GradingService
from app.utils.zip_handler import validate_submission_zip
from app.core.websockets import manager
from app.core import jwt as jwt_util

router = APIRouter()

@router.get("/competition/{competition_id}", response_model=APIResponse[List[SubmissionResponse]])
def list_competition_submissions(
    competition_id: str,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
):
    """
    List all submissions for a competition.
    Allowed for organizers or super admins.
    """
    competition = CompetitionService.get_competition_by_id(db, competition_id)
    if not competition:
        raise HTTPException(status_code=404, detail="Competition not found")
        
    is_organizer = competition.organizer_id == current_user.id
    is_admin = current_user.role == UserRole.SUPER_ADMIN
    
    if not is_organizer and not is_admin:
        raise HTTPException(status_code=403, detail="Not enough permissions to view submissions.")
        
    submissions = db.query(SubmissionModel).filter(SubmissionModel.competition_id == competition_id).order_by(SubmissionModel.created_at.desc()).all()
    return success_response(data=submissions, message="Submissions retrieved successfully")

@router.post("/{competition_id}/submit", response_model=APIResponse[SubmissionResponse])
async def create_submission(
    competition_id: str,
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
):
    """
    Submit a model ZIP file for a competition.
    Only enrolled users can submit.
    """
    # Check if competition exists
    competition = CompetitionService.get_competition_by_id(db, competition_id)
    if not competition:
        raise HTTPException(status_code=404, detail="Competition not found")
    
    # Check if user is enrolled
    participation = CompetitionService.get_user_participation(db, competition_id, current_user.id)
    if not participation:
        raise HTTPException(status_code=403, detail="You must be enrolled in this competition to submit.")
    
    # Save file
    zip_path = SubmissionService.save_submission_zip(competition_id, current_user.id, file)
    
    # Validate ZIP
    is_valid, error_msg = validate_submission_zip(zip_path)
    if not is_valid:
        if os.path.exists(zip_path):
            os.remove(zip_path)
        raise HTTPException(status_code=400, detail=error_msg)
    
    # Create DB record
    submission = SubmissionService.create_submission(db, competition_id, current_user.id, zip_path)
    
    # Enqueue grading task
    background_tasks.add_task(
        GradingService.process_submission,
        db,
        submission.id,
        competition.dataset_path,
        competition.metric_script_path
    )
    
    return success_response(data=submission, message="Submission received and queued for grading.")

@router.get("/{submission_id}", response_model=APIResponse[SubmissionDetail])
def get_submission(
    submission_id: str,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
):
    """
    Get detailed submission info including logs.
    """
    submission = SubmissionService.get_submission(db, submission_id)
    if not submission:
        raise HTTPException(status_code=404, detail="Submission not found")
    
    # Allow if user is owner or admin/organizer
    is_owner = submission.user_id == current_user.id
    # We need to check if user is organizer of this competition
    competition = CompetitionService.get_competition_by_id(db, submission.competition_id)
    is_organizer = competition.organizer_id == current_user.id
    is_admin = current_user.role == UserRole.SUPER_ADMIN

    if not is_owner and not is_admin and not is_organizer:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    return success_response(data=submission)

@router.patch("/{submission_id}/moderation", response_model=APIResponse[SubmissionResponse])
def update_submission_moderation(
    submission_id: str,
    obj_in: SubmissionModerationUpdate,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
):
    """
    Update moderation status of a submission.
    Allowed for organizers or super admins.
    """
    submission = SubmissionService.get_submission(db, submission_id)
    if not submission:
        raise HTTPException(status_code=404, detail="Submission not found")
        
    competition = CompetitionService.get_competition_by_id(db, submission.competition_id)
    is_organizer = competition.organizer_id == current_user.id
    is_admin = current_user.role == UserRole.SUPER_ADMIN
    
    if not is_organizer and not is_admin:
        raise HTTPException(status_code=403, detail="Not enough permissions to moderate.")
        
    updated = SubmissionService.update_moderation_status(
        db, 
        submission_id=submission_id, 
        moderation_status=obj_in.moderation_status, 
        admin_id=current_user.id,
        note=obj_in.note
    )
    return success_response(data=updated, message="Moderation status updated")

@router.post("/{submission_id}/regrade", response_model=APIResponse[SubmissionResponse])
def regrade_submission(
    submission_id: str,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
):
    """
    Manually trigger regrading of a submission.
    """
    submission = SubmissionService.get_submission(db, submission_id)
    if not submission:
        raise HTTPException(status_code=404, detail="Submission not found")
        
    competition = CompetitionService.get_competition_by_id(db, submission.competition_id)
    is_organizer = competition.organizer_id == current_user.id
    is_admin = current_user.role == UserRole.SUPER_ADMIN
    
    if not is_organizer and not is_admin:
        raise HTTPException(status_code=403, detail="Not enough permissions to regrade.")
        
    updated = SubmissionService.regrade_submission(db, submission_id, current_user.id)
    return success_response(data=updated, message="Submission reset for regrading")

@router.get("/{submission_id}/download")
def download_submission(
    submission_id: str,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
):
    """
    Download the submission ZIP file.
    Only organizers or super admins can download.
    """
    submission = SubmissionService.get_submission(db, submission_id)
    if not submission:
        raise HTTPException(status_code=404, detail="Submission not found")
        
    competition = CompetitionService.get_competition_by_id(db, submission.competition_id)
    is_organizer = competition.organizer_id == current_user.id
    is_admin = current_user.role == UserRole.SUPER_ADMIN
    
    if not is_organizer and not is_admin:
        raise HTTPException(status_code=403, detail="Not enough permissions to download.")
        
    if not os.path.exists(submission.zip_path):
        raise HTTPException(status_code=404, detail="File not found on server")
        
    return FileResponse(os.path.abspath(submission.zip_path), filename=f"submission_{submission_id}.zip")

@router.delete("/{submission_id}", response_model=APIResponse[bool])
def delete_submission(
    submission_id: str,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
):
    """
    Delete a submission.
    """
    submission = SubmissionService.get_submission(db, submission_id)
    if not submission:
        raise HTTPException(status_code=404, detail="Submission not found")
        
    competition = CompetitionService.get_competition_by_id(db, submission.competition_id)
    is_organizer = competition.organizer_id == current_user.id
    is_admin = current_user.role == UserRole.SUPER_ADMIN
    
    if not is_organizer and not is_admin:
        raise HTTPException(status_code=403, detail="Not enough permissions to delete.")
        
    success = SubmissionService.delete_submission(db, submission_id, current_user.id)
    return success_response(data=success, message="Submission deleted")
