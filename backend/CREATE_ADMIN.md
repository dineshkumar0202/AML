# Creating Admin Users

Since admin sign up has been removed from the UI, you can create admin users directly in the database or using Python:

## Method 1: Using Python Script

Create a file `create_admin.py` in the backend directory:

```python
from backend.database import SessionLocal
from backend.models.user import User, UserRole

def create_admin(name: str, email: str, password: str):
    db = SessionLocal()
    try:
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
    finally:
        db.close()

if __name__ == "__main__":
    create_admin("Admin User", "admin@amlguard.com", "admin123")
```

Run: `python create_admin.py`

## Method 2: Using SQLite directly

If using SQLite database:

```bash
sqlite3 aml_guard.db
```

Then run:

```sql
-- First, hash the password using bcrypt (you'll need to do this separately)
-- Then insert:
INSERT INTO users (name, email, hashed_password, role, created_at)
VALUES ('Admin User', 'admin@amlguard.com', '<hashed_password>', 'admin', datetime('now'));
```

## Method 3: Promote existing user to admin

```python
from backend.database import SessionLocal
from backend.models.user import User, UserRole

db = SessionLocal()
user = db.query(User).filter(User.email == "user@example.com").first()
if user:
    user.role = UserRole.ADMIN
    db.commit()
    print(f"User {user.email} promoted to admin")
db.close()
```
