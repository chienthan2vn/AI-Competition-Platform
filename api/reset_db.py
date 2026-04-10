import os
from sqlalchemy.orm import Session
from app.db.session import SessionLocal
from app.models.user import User, UserRole
from app.models.competition import Competition
from app.models.participation import Participation
from app.models.submission import Submission
from app.models.leaderboard import Leaderboard
from app.models.log import SubmissionLog
from app.models.audit import AuditLog
from app.core.security import get_password_hash
import shutil

def reset_database():
    db: Session = SessionLocal()
    try:
        print("--- Global Project Reset Started ---")
        
        # 1. Delete in order (Leaf to Parent)
        print("Cleaning system logs and entries...")
        db.query(SubmissionLog).delete()
        db.query(Leaderboard).delete()
        
        print("Cleaning submissions and participations...")
        db.query(Submission).delete()
        db.query(Participation).delete()
        
        print("Deleting all competitions...")
        db.query(Competition).delete()
        
        # 2. Delete Audit Logs
        print("Cleaning audit logs...")
        db.query(AuditLog).delete()
        
        # 3. Delete all users
        print("Deleting all users...")
        db.query(User).delete()
        
        db.commit()
        print("Database records cleared.")

        # 4. Re-create Super Admin
        admin_id = "263067f9-d96b-43a5-a1f3-cd0eaf56958d" # Preserving the ID if possible
        admin_user = User(
            id=admin_id,
            username="admin123",
            email="admin123@aiarena.vn",
            full_name="System Administrator",
            hashed_password=get_password_hash("admin123"),
            role=UserRole.SUPER_ADMIN,
            is_active=True
        )
        db.add(admin_user)
        db.commit()
        print(f"Super Admin 'admin' recreated with ID: {admin_id}")

        # 5. Clean Physical Files (Optional but requested)
        upload_dirs = ["uploads/competitions", "uploads/submissions"]
        for d in upload_dirs:
            if os.path.exists(d):
                print(f"Cleaning directory: {d}")
                for filename in os.listdir(d):
                    file_path = os.path.join(d, filename)
                    try:
                        if os.path.isfile(file_path) or os.path.islink(file_path):
                            os.unlink(file_path)
                        elif os.path.isdir(file_path):
                            shutil.rmtree(file_path)
                    except Exception as e:
                        print(f'Failed to delete {file_path}. Reason: {e}')

        print("--- Reset Complete ---")
        print("Login with: admin123 / admin123")

    except Exception as e:
        db.rollback()
        print(f"Error during reset: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    reset_database()
