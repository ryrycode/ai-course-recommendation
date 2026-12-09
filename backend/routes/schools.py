from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel

from database.dependencies import get_db
from dependencies.auth import get_current_user, require_roles
from models.school import School


router = APIRouter(prefix="/schools", tags=["Schools"])


class SchoolCreate(BaseModel):
    name: str
    school_code: str


class SchoolUpdate(BaseModel):
    name: str
    school_code: str
    status: str


def school_response(school):
    return {
        "id": school.id,
        "name": school.name,
        "school_code": school.school_code,
        "status": school.status
    }


@router.get("/")
def get_schools(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    schools = db.query(School).all()

    return [school_response(school) for school in schools]


@router.post("/")
def create_school(
    school_data: SchoolCreate,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("SUPER_ADMIN"))
):
    existing = db.query(School).filter(
        School.school_code == school_data.school_code
    ).first()

    if existing:
        raise HTTPException(status_code=409, detail="School code already exists")

    school = School(
        name=school_data.name,
        school_code=school_data.school_code,
        status="Active"
    )

    db.add(school)
    db.commit()
    db.refresh(school)

    return school_response(school)


@router.put("/{school_id}")
def update_school(
    school_id: int,
    school_data: SchoolUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("SUPER_ADMIN"))
):
    school = db.query(School).filter(School.id == school_id).first()

    if not school:
        raise HTTPException(status_code=404, detail="School not found")

    duplicate = db.query(School).filter(
        School.school_code == school_data.school_code,
        School.id != school_id
    ).first()

    if duplicate:
        raise HTTPException(status_code=409, detail="School code already exists")

    if school_data.status not in ["Active", "Inactive"]:
        raise HTTPException(status_code=400, detail="Invalid school status")

    school.name = school_data.name
    school.school_code = school_data.school_code
    school.status = school_data.status

    db.commit()
    db.refresh(school)

    return school_response(school)
