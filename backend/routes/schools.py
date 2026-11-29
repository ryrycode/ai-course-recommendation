from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database.dependencies import get_db
from models.school import School


router = APIRouter(
    prefix="/schools",
    tags=["Schools"]
)


@router.get("/")
def get_schools(db: Session = Depends(get_db)):
    schools = db.query(School).all()

    return [
        {
            "id": school.id,
            "name": school.name,
            "school_code": school.school_code,
            "status": school.status
        }
        for school in schools
    ]