import os
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from sqlalchemy.orm import Session
from typing import List, Optional
from app.core import deps
from app.core.responses import success_response, APIResponse
from app.models.user import User, UserRole
from app.models.participation import Participation
from app.schemas.competition import Competition, CompetitionCreate, CompetitionUpdate
from app.schemas.participation import Participation as ParticipationSchema
from app.schemas.user import UserResponse
from app.services.competition import CompetitionService
from app.services.export import ExportService
from fastapi.responses import StreamingResponse

router = APIRouter()

@router.post("/", response_model=APIResponse[Competition])
def create_competition(
    obj_in: CompetitionCreate,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.RoleChecker([UserRole.SUPER_ADMIN, UserRole.ORGANIZER]))
):
    # Check if slug exists
    if CompetitionService.get_competition_by_slug(db, obj_in.slug):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Slug already exists")
    
    competition = CompetitionService.create_competition(db, obj_in, current_user.id)
    return success_response(data=competition, message="Competition created successfully")

@router.get("/", response_model=APIResponse[List[Competition]])
def list_competitions(
    db: Session = Depends(deps.get_db),
    skip: int = 0,
    limit: int = 100,
    search: Optional[str] = None,
    category: Optional[str] = None,
    status: Optional[str] = None,
    prize_type: Optional[str] = None,
    difficulty: Optional[str] = None
):
    competitions = CompetitionService.get_competitions(
        db, 
        skip=skip, 
        limit=limit,
        search=search,
        category=category,
        status=status,
        prize_type=prize_type,
        difficulty=difficulty
    )
    return success_response(data=competitions, message="Competitions retrieved successfully")

@router.get("/{slug}", response_model=APIResponse[Competition])
def get_competition(
    slug: str,
    db: Session = Depends(deps.get_db),
    current_user: Optional[User] = Depends(deps.get_current_user_optional)
):
    competition = CompetitionService.get_competition_by_slug(db, slug)
    if not competition:
        raise HTTPException(status_code=404, detail="Competition not found")
    
    # Check participation if user is authenticated
    if current_user:
        participation = CompetitionService.get_user_participation(db, competition.id, current_user.id)
        setattr(competition, "is_participant", participation is not None)
    
    # Check if train data exists
    train_dir = os.path.join("uploads", competition.id, "train")
    setattr(competition, "has_train_data", os.path.exists(train_dir))
        
    return success_response(data=competition, message="Competition retrieved successfully")


@router.put("/{competition_id}", response_model=APIResponse[Competition])
def update_competition(
    competition_id: str,
    obj_in: CompetitionUpdate,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.RoleChecker([UserRole.SUPER_ADMIN, UserRole.ORGANIZER]))
):
    competition = CompetitionService.get_competition_by_id(db, competition_id)
    if not competition:
        raise HTTPException(status_code=404, detail="Competition not found")
    
    # Only super_admin or the organizer can update
    if current_user.role != UserRole.SUPER_ADMIN and competition.organizer_id != current_user.id:
         raise HTTPException(status_code=403, detail="Not enough permissions")
    
    updated_competition = CompetitionService.update_competition(db, competition, obj_in)
    return success_response(data=updated_competition, message="Competition updated successfully")

@router.post("/{competition_id}/banner")
def upload_banner(
    competition_id: str,
    file: UploadFile = File(...),
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.RoleChecker([UserRole.SUPER_ADMIN, UserRole.ORGANIZER]))
):
    competition = CompetitionService.get_competition_by_id(db, competition_id)
    if not competition:
        raise HTTPException(status_code=404, detail="Competition not found")
    
    path = CompetitionService.save_upload(competition_id, file, "banner")
    competition.banner_image = path
    db.commit()
    return success_response(data={"path": path}, message="Banner uploaded successfully")

@router.post("/{competition_id}/dataset")
def upload_dataset(
    competition_id: str,
    file: UploadFile = File(...),
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.RoleChecker([UserRole.SUPER_ADMIN, UserRole.ORGANIZER]))
):
    competition = CompetitionService.get_competition_by_id(db, competition_id)
    if not competition:
        raise HTTPException(status_code=404, detail="Competition not found")
    
    path = CompetitionService.save_upload(competition_id, file, "dataset")
    
    # Validate ZIP structure
    is_valid, error_msg = CompetitionService.validate_dataset_zip(path)
    if not is_valid:
        if os.path.exists(path):
            os.remove(path)
        raise HTTPException(status_code=400, detail=error_msg)
        
    competition.dataset_path = path
    
    # Extract train data if exists
    CompetitionService.extract_train_data(competition_id, path)
    
    db.commit()
    return success_response(data={"path": path}, message="Dataset uploaded and validated successfully")

@router.post("/{competition_id}/metric")
def upload_metric(
    competition_id: str,
    file: UploadFile = File(...),
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.RoleChecker([UserRole.SUPER_ADMIN, UserRole.ORGANIZER]))
):
    competition = CompetitionService.get_competition_by_id(db, competition_id)
    if not competition:
        raise HTTPException(status_code=404, detail="Competition not found")
    
    path = CompetitionService.save_upload(competition_id, file, "metric")
    
    # Validate metric script
    is_valid, error_msg = CompetitionService.validate_metric_script(path)
    if not is_valid:
        if os.path.exists(path):
            os.remove(path)
        raise HTTPException(status_code=400, detail=error_msg)
        
    competition.metric_script_path = path
    db.commit()
    return success_response(data={"path": path}, message="Metric script uploaded and validated successfully")

@router.post("/{competition_id}/enroll", response_model=APIResponse[ParticipationSchema])
def enroll_competition(
    competition_id: str,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
):
    competition = CompetitionService.get_competition_by_id(db, competition_id)
    if not competition:
        raise HTTPException(status_code=404, detail="Competition not found")
        
    # Check if already enrolled
    existing = CompetitionService.get_user_participation(db, competition_id, current_user.id)
    if existing:
        raise HTTPException(status_code=400, detail="User already enrolled in this competition")
    
    # Check privacy
    if competition.is_private:
        is_privileged = current_user.role == UserRole.SUPER_ADMIN or competition.organizer_id == current_user.id
        if not is_privileged:
            raise HTTPException(
                status_code=403, 
                detail="This competition is private. You must be invited by the organizer to join."
            )
        
    participation = CompetitionService.enroll_user(db, competition_id, current_user.id)
    return success_response(data=participation, message="Enrolled successfully")

@router.get("/{competition_id}/members", response_model=APIResponse[List[UserResponse]])
def list_members(
    competition_id: str,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
):
    """
    List all enrolled members of a competition.
    Allowed for organizers or super admins.
    """
    competition = CompetitionService.get_competition_by_id(db, competition_id)
    if not competition:
        raise HTTPException(status_code=404, detail="Competition not found")
        
    is_organizer = competition.organizer_id == current_user.id
    is_admin = current_user.role == UserRole.SUPER_ADMIN
    
    if not is_organizer and not is_admin:
        raise HTTPException(status_code=403, detail="Not enough permissions to view member list.")
        
    # Get participations and extract users
    participations = db.query(Participation).filter(Participation.competition_id == competition_id).all()
    user_ids = [p.user_id for p in participations]
    from app.models.user import User as UserModel
    users = db.query(UserModel).filter(UserModel.id.in_(user_ids)).all()
    
    return success_response(data=users, message="Members retrieved successfully")

@router.delete("/{competition_id}/members/{user_id}", response_model=APIResponse[bool])
def remove_member(
    competition_id: str,
    user_id: str,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
):
    """
    Remove a member from a competition.
    Allowed for organizers or super admins.
    """
    competition = CompetitionService.get_competition_by_id(db, competition_id)
    if not competition:
        raise HTTPException(status_code=404, detail="Competition not found")
        
    is_organizer = competition.organizer_id == current_user.id
    is_admin = current_user.role == UserRole.SUPER_ADMIN
    
    if not is_organizer and not is_admin:
        raise HTTPException(status_code=403, detail="Not enough permissions to remove members.")
        
    success = CompetitionService.remove_member(db, competition_id, user_id, current_user.id)
    if not success:
         raise HTTPException(status_code=404, detail="Participation not found")
         
    return success_response(data=success, message="Member removed successfully")

@router.get("/{competition_id}/export")
def export_results(
    competition_id: str,
    format: str = "csv",
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
):
    """
    Export competition results as CSV or XLSX.
    Allowed for organizers or super admins.
    """
    competition = CompetitionService.get_competition_by_id(db, competition_id)
    if not competition:
        raise HTTPException(status_code=404, detail="Competition not found")
        
    is_organizer = competition.organizer_id == current_user.id
    is_admin = current_user.role == UserRole.SUPER_ADMIN
    
    if not is_organizer and not is_admin:
        raise HTTPException(status_code=403, detail="Not enough permissions to export results.")
        
    buffer, content_type, extension = ExportService.generate_competition_results(db, competition_id, format)
    
    filename = f"results_{competition.slug}.{extension}"
    
    return StreamingResponse(
        buffer,
        media_type=content_type,
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )

@router.get("/{competition_id}/train-data")
def download_train_data(
    competition_id: str,
    db: Session = Depends(deps.get_db)
):
    """
    Download the training data for a competition as a ZIP file.
    """
    competition = CompetitionService.get_competition_by_id(db, competition_id)
    if not competition:
        raise HTTPException(status_code=404, detail="Competition not found")
        
    train_dir = os.path.join("uploads", competition_id, "train")
    if not os.path.exists(train_dir):
        raise HTTPException(status_code=404, detail="Training data not found for this competition")
        
    # Zip in memory
    import zipfile
    import io
    
    buf = io.BytesIO()
    # Note: Using base path 'uploads/<id>' so the zip contains a 'train/' folder
    base_path = os.path.join("uploads", competition_id)
    
    with zipfile.ZipFile(buf, 'w', zipfile.ZIP_DEFLATED) as z:
        for root, dirs, files in os.walk(train_dir):
            for file in files:
                abs_path = os.path.join(root, file)
                rel_path = os.path.relpath(abs_path, base_path)
                z.write(abs_path, rel_path)
    
    buf.seek(0)
    return StreamingResponse(
        buf,
        media_type="application/zip",
        headers={"Content-Disposition": f"attachment; filename=train_data_{competition.slug}.zip"}
    )
