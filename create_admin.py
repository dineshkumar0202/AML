"""
Script to create an admin user for AML-Guard AI
Run this script to create an admin account that can access the admin panel.
"""

from backend.database import SessionLocal, Base, engine
from backend.models.user import User, UserRole

# Create tables if they don't exist
Base.metadata.create_all(bind=engine)

def create_admin(name: str, email: str, password: str):
    """Create an admin user in the database."""
    db = SessionLocal()
    try:
        # Check if user already exists
        existing = db.query(User).filter(User.email == email).first()
        if existing:
            print(f"❌ User with email {email} already exists")
            if existing.role == UserRole.ADMIN:
                print(f"✅ This user is already an admin")
            else:
                print(f"💡 To promote this user to admin, update their role in the database")
            return False
        
        # Create admin user
        admin = User(
            name=name,
            email=email,
            hashed_password=User.hash_password(password),
            role=UserRole.ADMIN
        )
        
        db.add(admin)
        db.commit()
        db.refresh(admin)
        
        print(f"✅ Admin user created successfully!")
        print(f"   Name: {admin.name}")
        print(f"   Email: {admin.email}")
        print(f"   Role: {admin.role.value}")
        print(f"\n🔐 You can now sign in with these credentials at http://localhost:5173")
        return True
        
    except Exception as e:
        db.rollback()
        print(f"❌ Error creating admin user: {str(e)}")
        return False
    finally:
        db.close()

def promote_to_admin(email: str):
    """Promote an existing user to admin."""
    db = SessionLocal()
    try:
        user = db.query(User).filter(User.email == email).first()
        if not user:
            print(f"❌ User with email {email} not found")
            return False
        
        if user.role == UserRole.ADMIN:
            print(f"✅ User {email} is already an admin")
            return True
        
        user.role = UserRole.ADMIN
        db.commit()
        
        print(f"✅ User promoted to admin successfully!")
        print(f"   Name: {user.name}")
        print(f"   Email: {user.email}")
        print(f"   Role: {user.role.value}")
        return True
        
    except Exception as e:
        db.rollback()
        print(f"❌ Error promoting user: {str(e)}")
        return False
    finally:
        db.close()

if __name__ == "__main__":
    print("=" * 60)
    print("AML-Guard AI - Admin User Creation")
    print("=" * 60)
    print()
    
    # Create a default admin user
    # You can modify these values or comment this out and use the functions above
    create_admin(
        name="Admin User",
        email="admin@amlguard.com",
        password="admin123"
    )
    
    print()
    print("=" * 60)
    
    # Example: To promote an existing user to admin, uncomment below:
    # promote_to_admin("user@example.com")
