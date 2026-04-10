import os
import shutil
import uuid
from typing import List, Optional
from sqlalchemy.orm import Session
from app.models.competition import Competition
from app.models.participation import Participation, ParticipationStatus
from app.schemas.competition import CompetitionCreate, CompetitionUpdate
from app.schemas.participation import ParticipationCreate
from app.services.audit import AuditService

class CompetitionService:
    @staticmethod
    def get_competitions(
        db: Session, 
        skip: int = 0, 
        limit: int = 100,
        search: Optional[str] = None,
        category: Optional[str] = None,
        status: Optional[str] = None,
        prize_type: Optional[str] = None,
        difficulty: Optional[str] = None
    ):
        query = db.query(Competition)
        if status:
            query = query.filter(Competition.status == status)
        if category:
            query = query.filter(Competition.category == category)
        if prize_type:
            query = query.filter(Competition.prize_type == prize_type)
        if difficulty:
            query = query.filter(Competition.difficulty == difficulty)
        if search:
            query = query.filter(
                (Competition.title.ilike(f"%{search}%")) | 
                (Competition.description.ilike(f"%{search}%"))
            )
        return query.order_by(Competition.created_at.desc()).offset(skip).limit(limit).all()

    @staticmethod
    def get_competition_by_id(db: Session, competition_id: str):
        return db.query(Competition).filter(Competition.id == competition_id).first()

    @staticmethod
    def get_competition_by_slug(db: Session, slug: str):
        return db.query(Competition).filter(Competition.slug == slug).first()

    @staticmethod
    def create_competition(db: Session, obj_in: CompetitionCreate, organizer_id: str):
        db_obj = Competition(
            id=str(uuid.uuid4()),
            title=obj_in.title,
            slug=obj_in.slug,
            description=obj_in.description,
            short_description=obj_in.short_description,
            start_date=obj_in.start_date,
            end_date=obj_in.end_date,
            status=obj_in.status,
            category=obj_in.category,
            prize_type=obj_in.prize_type,
            difficulty=obj_in.difficulty,
            is_private=obj_in.is_private,
            config=obj_in.config,
            organizer_id=organizer_id
        )
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    @staticmethod
    def update_competition(db: Session, db_obj: Competition, obj_in: CompetitionUpdate):
        update_data = obj_in.dict(exclude_unset=True)
        for field in update_data:
            setattr(db_obj, field, update_data[field])
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    @staticmethod
    def get_user_participation(db: Session, competition_id: str, user_id: str):
        return db.query(Participation).filter(
            Participation.competition_id == competition_id,
            Participation.user_id == user_id
        ).first()

    @staticmethod
    def enroll_user(db: Session, competition_id: str, user_id: str):
        db_participation = Participation(
            id=str(uuid.uuid4()),
            user_id=user_id,
            competition_id=competition_id,
            status=ParticipationStatus.ACTIVE
        )
        db.add(db_participation)
        db.commit()
        db.refresh(db_participation)
        return db_participation

    @staticmethod
    def remove_member(db: Session, competition_id: str, user_id: str, admin_id: str):
        participation = db.query(Participation).filter(
            Participation.competition_id == competition_id,
            Participation.user_id == user_id
        ).first()
        
        if not participation:
            return False
            
        # Log the action
        AuditService.log_action(
            db,
            user_id=admin_id,
            action="remove_member",
            target_type="competition",
            target_id=competition_id,
            details={"removed_user_id": user_id}
        )
        
        db.delete(participation)
        db.commit()
        return True

    @staticmethod
    def save_upload(competition_id: str, file, subfolder: str):
        # Base upload directory should be outside 'app' if possible, 
        # but in docker-compose it's mapped to ./data/uploads -> /app/uploads
        # So 'uploads' in the current working directory (/app) is the right place.
        upload_dir = os.path.join("uploads", competition_id, subfolder)
        os.makedirs(upload_dir, exist_ok=True)
        file_path = os.path.join(upload_dir, file.filename)
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        return file_path

    @staticmethod
    def validate_dataset_zip(file_path: str):
        import zipfile
        try:
            with zipfile.ZipFile(file_path, 'r') as zip_ref:
                file_list = zip_ref.namelist()
                # Check for 'test/' directory
                has_test = any(f.startswith('test/') for f in file_list)
                if not has_test:
                    return False, "Dataset ZIP must contain a 'test/' directory with 'public/' and 'private/' subdirectories."
                
                # Check for public/private subfolders inside test
                has_public = any(f.startswith('test/public/') for f in file_list)
                has_private = any(f.startswith('test/private/') for f in file_list)
                
                if not has_public or not has_private:
                    return False, "Dataset ZIP 'test/' directory must contain 'public/' and 'private/' subdirectories."
                    
                return True, None
        except zipfile.BadZipFile:
            return False, "Invalid ZIP file."

    @staticmethod
    def extract_train_data(competition_id: str, zip_path: str):
        import zipfile
        # Base path for extraction: uploads/<comp_id>/
        # The 'train/' folder in zip will be extracted as uploads/<comp_id>/train/
        base_dir = os.path.join("uploads", competition_id)
        os.makedirs(base_dir, exist_ok=True)
        
        train_dir = os.path.join(base_dir, "train")
        if os.path.exists(train_dir):
            shutil.rmtree(train_dir) # Clean up old train data
            
        with zipfile.ZipFile(zip_path, 'r') as zip_ref:
            train_files = [f for f in zip_ref.namelist() if f.startswith('train/')]
            if train_files:
                zip_ref.extractall(base_dir, members=train_files)
                return True
        return False

    @staticmethod
    def validate_metric_script(file_path: str):
        if not file_path.endswith('.py'):
            return False, "Metric script must be a Python (.py) file."
        
        # Simple check for 'evaluate' or 'score' function can be added here
        try:
            with open(file_path, 'r') as f:
                content = f.read()
                if 'def evaluate' not in content and 'def score' not in content:
                    return False, "Metric script must define an 'evaluate' or 'score' function."
        except Exception:
            return False, "Could not read metric script."
            
        return True, None
