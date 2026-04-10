import sys
import os

# Add the current directory to sys.path to allow importing from the 'app' module
sys.path.append(os.getcwd())

from uuid import uuid4
from sqlalchemy.orm import Session
from app.db.session import SessionLocal
from app.models.user import User, UserRole
from app.core import security

def create_super_user(email: str, username: str, password: str):
    db = SessionLocal()
    try:
        # Check if user exists
        user = db.query(User).filter(User.email == email).first()
        if user:
            print(f"User with email {email} already exists. Updating to Super Admin...")
            user.role = UserRole.SUPER_ADMIN
            db.commit()
            print("Successfully updated user to Super Admin.")
            return

        # Create new user
        new_user = User(
            id=str(uuid4()),
            email=email,
            username=username,
            hashed_password=security.get_password_hash(password),
            full_name="Platform Root",
            role=UserRole.SUPER_ADMIN,
            is_active=True
        )
        db.add(new_user)
        db.commit()
        print(f"Successfully created Super Admin: {email}")
    finally:
        db.close()

if __name__ == "__main__":
    if len(sys.argv) < 4:
        print("Usage: python createsuperuser.py <email> <username> <password>")
    else:
        create_super_user(sys.argv[1], sys.argv[2], sys.argv[3])
