from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel

from database.dependencies import get_db
from dependencies.auth import get_current_user, require_roles
from models.student import Student
from models.school import School
from models.setting import Setting


router = APIRouter(prefix="/students", tags=["Students"])


def check_maintenance_mode(db: Session):
    setting = db.query(Setting).filter(
        Setting.key == "maintenance_mode"
    ).first()

    if setting and setting.value.lower() == "true":
        raise HTTPException(
            status_code=503,
            detail="Thinker is currently under maintenance. Please try again later."
        )

class StudentCreate(BaseModel):
    full_name: str
    email: str
    current_school: str
    strand: str
    college_year: int


class StudentUpdate(BaseModel):
    full_name: str
    email: str
    current_school: str
    strand: str
    college_year: int


def student_response(student):
    return {
        "id": student.id,
        "full_name": student.full_name,
        "email": student.email,
        "current_school": student.current_school,
        "strand": student.strand,
        "college_year": student.college_year,
        "school_id": student.school_id
    }


def scoped_students_query(db, current_user):
    query = db.query(Student)

    if current_user.role != "SUPER_ADMIN":
        if current_user.school_id is None:
            raise HTTPException(status_code=403, detail="No assigned school")
        query = query.filter(Student.school_id == current_user.school_id)

    return query


@router.post("/")
def create_student(
    student_data: StudentCreate,
    db: Session = Depends(get_db)
):
    check_maintenance_mode(db)

    student = Student(
        **student_data.model_dump(),
        school_id=None
    )
    db.add(student)
    db.commit()
    db.refresh(student)
    return student_response(student)


@router.get("/")
def list_students(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    students = scoped_students_query(db, current_user).order_by(Student.id.desc()).all()
    return [student_response(student) for student in students]


@router.get("/{student_id}")
def get_student(
    student_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    student = scoped_students_query(db, current_user).filter(
        Student.id == student_id
    ).first()

    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    return student_response(student)


@router.put("/{student_id}")
def update_student(
    student_id: int,
    student_data: StudentUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    student = scoped_students_query(db, current_user).filter(
        Student.id == student_id
    ).first()

    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    for key, value in student_data.model_dump().items():
        setattr(student, key, value)

    db.commit()
    db.refresh(student)
    return student_response(student)


@router.patch("/{student_id}/assign-school")
def assign_student_school(
    student_id: int,
    school_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("SUPER_ADMIN"))
):
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    school = db.query(School).filter(School.id == school_id).first()
    if not school:
        raise HTTPException(status_code=404, detail="School not found")

    if school.status != "Active":
        raise HTTPException(status_code=400, detail="Cannot assign an inactive school")

    student.school_id = school.id
    db.commit()
    db.refresh(student)

    return {
        "message": "Student successfully assigned to school",
        "student": student_response(student),
        "assigned_school": {"id": school.id, "name": school.name}
    }
