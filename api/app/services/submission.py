import os
import shutil
import uuid
from datetime import datetime
from typing import List, Optional
from sqlalchemy.orm import Session
from app.models.submission import Submission, SubmissionStatus, ModerationStatus
from app.models.log import SubmissionLog
from app.schemas.submission import SubmissionCreate, SubmissionUpdate
from app.services.audit import AuditService

class SubmissionService:
    @staticmethod
    def create_submission(db: Session, competition_id: str, user_id: str, zip_path: str):
        db_obj = Submission(
            id=str(uuid.uuid4()),
            competition_id=competition_id,
            user_id=user_id,
            zip_path=zip_path,
            status=SubmissionStatus.QUEUED
        )
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    @staticmethod
    def get_submission(db: Session, submission_id: str):
        return db.query(Submission).filter(Submission.id == submission_id).first()

    @staticmethod
    def get_user_submissions(db: Session, user_id: str, competition_id: Optional[str] = None):
        query = db.query(Submission).filter(Submission.user_id == user_id)
        if competition_id:
            query = query.filter(Submission.competition_id == competition_id)
        return query.order_by(Submission.created_at.desc()).all()

    @staticmethod
    def update_submission(db: Session, submission_id: str, obj_in: SubmissionUpdate):
        db_obj = db.query(Submission).filter(Submission.id == submission_id).first()
        if not db_obj:
            return None
        
        update_data = obj_in.model_dump(exclude_unset=True)
        for field in update_data:
            setattr(db_obj, field, update_data[field])
        
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    @staticmethod
    def add_log(db: Session, submission_id: str, content: str, log_type: str = "stdout"):
        db_obj = SubmissionLog(
            id=str(uuid.uuid4()),
            submission_id=submission_id,
            content=content,
            log_type=log_type
        )
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    @staticmethod
    def get_logs(db: Session, submission_id: str):
        return db.query(SubmissionLog).filter(SubmissionLog.submission_id == submission_id).order_by(SubmissionLog.timestamp.asc()).all()

    @staticmethod
    def save_submission_zip(competition_id: str, user_id: str, file):
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        upload_dir = os.path.join("uploads", competition_id, "submissions", user_id)
        os.makedirs(upload_dir, exist_ok=True)
        
        filename = f"{timestamp}_{file.filename}"
        file_path = os.path.join(upload_dir, filename)
        
        file.file.seek(0)
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        return file_path

    @staticmethod
    def update_moderation_status(
        db: Session, 
        submission_id: str, 
        moderation_status: ModerationStatus, 
        admin_id: str,
        note: Optional[str] = None
    ):
        submission = db.query(Submission).filter(Submission.id == submission_id).first()
        if not submission:
            return None
        
        old_status = submission.moderation_status
        submission.moderation_status = moderation_status
        db.add(submission)
        
        # Log the action
        AuditService.log_action(
            db,
            user_id=admin_id,
            action="update_moderation",
            target_type="submission",
            target_id=submission_id,
            details={
                "old_status": old_status,
                "new_status": moderation_status,
                "note": note
            }
        )
        
        db.commit()
        db.refresh(submission)
        return submission

    @staticmethod
    def regrade_submission(db: Session, submission_id: str, admin_id: str):
        submission = db.query(Submission).filter(Submission.id == submission_id).first()
        if not submission:
            return None
        
        # Reset status and scores
        submission.status = SubmissionStatus.QUEUED
        submission.current_score = None
        submission.public_score = None
        submission.private_score = None
        db.add(submission)
        
        # Log the action
        AuditService.log_action(
            db,
            user_id=admin_id,
            action="regrade_submission",
            target_type="submission",
            target_id=submission_id
        )
        
        db.commit()
        db.refresh(submission)
        return submission

    @staticmethod
    def delete_submission(db: Session, submission_id: str, admin_id: str):
        submission = db.query(Submission).filter(Submission.id == submission_id).first()
        if not submission:
            return False
        
        # Log the action
        AuditService.log_action(
            db,
            user_id=admin_id,
            action="delete_submission",
            target_type="submission",
            target_id=submission_id,
            details={"competition_id": submission.competition_id, "user_id": submission.user_id}
        )
        
        db.delete(submission)
        db.commit()
        return True
