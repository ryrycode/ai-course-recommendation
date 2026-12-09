from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from pydantic import BaseModel, EmailStr, Field
from typing import Optional, Literal

from database.dependencies import get_db
from dependencies.auth import require_roles
from services.security import hash_password

from models.user import User
from models.school import School


router = APIRouter(prefix="/users", tags=["Users"])

ALLOWED_ROLES = ["SCHOOL_ADMIN", "GUIDANCE_COUNSELOR"]


# REQUEST SCHEMAS

class UserCreate(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    email: EmailStr
    password: str = Field(min_length=8)
    role: Literal["SCHOOL_ADMIN", "GUIDANCE_COUNSELOR"]
    school_id: int


class UserUpdate(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    email: EmailStr
    role: Literal["SCHOOL_ADMIN", "GUIDANCE_COUNSELOR"]
    school_id: int


class UserStatusUpdate(BaseModel):
    status: Literal["Active", "Inactive"]


# HELPER FUNCTIONS

def validate_school(db, school_id):
    school = db.query(School).filter(
        School.id == school_id,
        School.status == "Active"
    ).first()

    if not school:
        raise HTTPException(
            status_code=400,
            detail="School does not exist or is inactive"
        )

    return school


def user_response(user):
    return {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "role": user.role,
        "school_id": user.school_id,
        "status": user.status
    }


# VIEW USERS

@router.get("/")
def get_users(
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("SUPER_ADMIN"))
):
    users = db.query(User).order_by(User.id.asc()).all()

    return [user_response(user) for user in users]


@router.get("/{user_id}")
def get_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("SUPER_ADMIN"))
):
    user = db.query(User).filter(User.id == user_id).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    return user_response(user)


# CREATE STAFF ACCOUNT

@router.post("/")
def create_user(
    user_data: UserCreate,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("SUPER_ADMIN"))
):
    email = str(user_data.email).lower().strip()

    existing_user = db.query(User).filter(
        User.email == email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="An account with this email already exists"
        )

    validate_school(db, user_data.school_id)

    new_user = User(
        name=user_data.name.strip(),
        email=email,
        password_hash=hash_password(user_data.password),
        role=user_data.role,
        school_id=user_data.school_id,
        status="Active"
    )

    try:
        db.add(new_user)
        db.commit()
        db.refresh(new_user)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Unable to create account. The email may already be registered."
        )

    return {
        "message": "User account created successfully",
        "user": user_response(new_user)
    }


# UPDATE STAFF INFORMATION

@router.put("/{user_id}")
def update_user(
    user_id: int,
    user_data: UserUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("SUPER_ADMIN"))
):
    user = db.query(User).filter(User.id == user_id).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if user.role == "SUPER_ADMIN":
        raise HTTPException(
            status_code=403,
            detail="Super Admin accounts cannot be modified through this endpoint"
        )

    email = str(user_data.email).lower().strip()

    existing_user = db.query(User).filter(
        User.email == email,
        User.id != user_id
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="Email is already used by another account"
        )

    validate_school(db, user_data.school_id)

    user.name = user_data.name.strip()
    user.email = email
    user.role = user_data.role
    user.school_id = user_data.school_id

    try:
        db.commit()
        db.refresh(user)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Unable to update user account"
        )

    return {
        "message": "User account updated successfully",
        "user": user_response(user)
    }


# ACTIVATE OR DEACTIVATE STAFF ACCOUNT

@router.patch("/{user_id}/status")
def update_user_status(
    user_id: int,
    status_data: UserStatusUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("SUPER_ADMIN"))
):
    user = db.query(User).filter(User.id == user_id).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if user.role == "SUPER_ADMIN":
        raise HTTPException(
            status_code=403,
            detail="Super Admin accounts cannot be deactivated through this endpoint"
        )

    if user.id == current_user.id and status_data.status == "Inactive":
        raise HTTPException(
            status_code=400,
            detail="You cannot deactivate your own account"
        )

    user.status = status_data.status
    db.commit()
    db.refresh(user)

    return {
        "message": f"User account {status_data.status.lower()} successfully",
        "user": user_response(user)
    }
