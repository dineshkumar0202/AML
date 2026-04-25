from backend.database import SessionLocal
from backend.models.user import User, UserRole
import os
import sys

# Ensure backend is in path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

def create_admin(name: str, email: str, password: str):
    db = SessionLocal()
    try:
        # Create tables first
        from backend.database import engine, Base
        Base.metadata.create_all(bind=engine)
        
        # Check if user exists
        existing = db.query(User).filter(User.email == email).first()
        if existing:
            print(f"User with email {email} already exists")
            return
        
        # Create admin user
        admin = User(
            name=name,
            email=email,
            hashed_password=User.hash_password(password),
            role=UserRole.ADMIN
        )
        
        db.add(admin)
        db.commit()
        print(f"Admin user created: {email}")
        print(f"Password: {password}")
    finally:
        db.close()

if __name__ == "__main__":
    create_admin("Admin User", "admin@amlguard.com", "admin123")
