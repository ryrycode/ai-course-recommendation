from getpass import getpass

from database.connection import SessionLocal
import models
from models.user import User
from services.security import hash_password


EMAIL = "ryrycode18251825@gmail.com"


def create_super_admin():
    db = SessionLocal()

    try:
        existing_user = db.query(User).filter(
            User.email == EMAIL
        ).first()

        if existing_user:
            print("An account with this email already exists.")
            return

        name = input(
            "Super Admin name [Thinker Super Admin]: "
        ).strip() or "Thinker Super Admin"

        password = getpass("Create your password: ")
        confirm_password = getpass("Confirm your password: ")

        if len(password) < 12:
            print("Password must contain at least 12 characters.")
            return

        if password != confirm_password:
            print("Passwords do not match.")
            return

        admin = User(
            name=name,
            email=EMAIL,
            password_hash=hash_password(password),
            role="SUPER_ADMIN",
            school_id=None,
            status="Active"
        )

        db.add(admin)
        db.commit()

        print("\nSuper Admin account created successfully!")
        print("Email:", EMAIL)
        print("Role: SUPER_ADMIN")
        print("School: All Schools")
        print("Status: Active")

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


if __name__ == "__main__":
    create_super_admin()
