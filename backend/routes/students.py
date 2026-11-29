from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database.dependencies import get_db
from models.student import Student


router = APIRouter(
    prefix="/students",
    tags=["Students"]
)


@router.post("/")
def create_student(
    email: str,
    school_id: int,
    db: Session = Depends(get_db)
):
    student = Student(
        email=email,
        school_id=school_id
    )

    db.add(student)
    db.commit()
    db.refresh(student)

    return {
        "id": student.id,
        "email": student.email,
        "school_id": student.school_id,
        "message": "Student created successfully"
    }
    