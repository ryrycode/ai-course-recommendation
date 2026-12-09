from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr
from sqlalchemy.orm import Session

from database.dependencies import get_db
from models.user import User
from services.security import verify_password, create_access_token


router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


@router.post("/login")
def admin_login(
    login_data: LoginRequest,
    db: Session = Depends(get_db)
):
    email = str(login_data.email).strip().lower()

    user = db.query(User).filter(
        User.email == email
    ).first()

    if not user or not verify_password(
        login_data.password,
        user.password_hash
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    if user.status != "Active":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account is inactive"
        )

    if user.role not in [
        "SUPER_ADMIN",
        "SCHOOL_ADMIN",
        "GUIDANCE_COUNSELOR"
    ]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account does not have admin access"
        )

    if user.role in [
        "SCHOOL_ADMIN",
        "GUIDANCE_COUNSELOR"
    ] and user.school_id is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account has no assigned school"
        )

    access_token = create_access_token({
        "sub": str(user.id),
        "role": user.role,
        "school_id": user.school_id
    })

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": user.role,
            "school_id": user.school_id,
            "status": user.status
        }
    }

from dependencies.auth import get_current_user

@router.get("/me")
def get_my_account(
    current_user: User = Depends(get_current_user)
):
    return {
        "id": current_user.id,
        "name": current_user.name,
        "email": current_user.email,
        "role": current_user.role,
        "school_id": current_user.school_id,
        "status": current_user.status
    }
