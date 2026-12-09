from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional

from database.dependencies import get_db
from dependencies.auth import get_current_user, require_roles

from models.course import Course
from models.criterion import Criterion
from models.course_criterion import CourseCriterion
from models.school_course import SchoolCourse
from models.school import School

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional

router = APIRouter(prefix="/courses", tags=["Courses"])


# REQUEST SCHEMAS

class CourseCreate(BaseModel):
    name: str
    description: Optional[str] = None
    program_type: str = "Bachelor's Degree"


class CourseUpdate(BaseModel):
    name: str
    description: Optional[str] = None
    program_type: str
    status: str


class WeightItem(BaseModel):
    criterion_id: int
    weight: int


class CourseWeightsUpdate(BaseModel):
    weights: list[WeightItem]


# HELPER FUNCTIONS

def course_response(course):
    return {
        "id": course.id,
        "name": course.name,
        "description": course.description,
        "program_type": course.program_type,
        "status": course.status
    }


def check_school_access(school_id, current_user):
    if current_user.role != "SUPER_ADMIN":
        if current_user.school_id != school_id:
            raise HTTPException(
                status_code=403,
                detail="You can only manage your assigned school"
            )


# VIEW COURSES

@router.get("/")
def get_courses(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    query = db.query(Course).filter(Course.status == "Active")

    if current_user.role != "SUPER_ADMIN":
        if current_user.school_id is None:
            raise HTTPException(status_code=403, detail="No assigned school")

        query = query.join(
            SchoolCourse,
            SchoolCourse.course_id == Course.id
        ).filter(
            SchoolCourse.school_id == current_user.school_id,
            SchoolCourse.status == "Active"
        )

    courses = query.order_by(Course.name.asc()).distinct().all()

    return [course_response(course) for course in courses]


@router.get("/criteria/list")
def get_criteria(
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("SUPER_ADMIN"))
):
    criteria = db.query(Criterion).filter(
        Criterion.active == True
    ).order_by(Criterion.name.asc()).all()

    return [
        {
            "id": item.id,
            "name": item.name,
            "description": item.description
        }
        for item in criteria
    ]


@router.get("/{course_id}")
def get_course(
    course_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    query = db.query(Course).filter(
        Course.id == course_id,
        Course.status == "Active"
    )

    if current_user.role != "SUPER_ADMIN":
        query = query.join(SchoolCourse).filter(
            SchoolCourse.school_id == current_user.school_id,
            SchoolCourse.status == "Active"
        )

    course = query.first()

    if not course:
        raise HTTPException(status_code=404, detail="Course not found")

    return course_response(course)


# CREATE, UPDATE, DEACTIVATE COURSES

@router.post("/")
def create_course(
    course_data: CourseCreate,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("SUPER_ADMIN"))
):
    if not course_data.name.strip():
        raise HTTPException(status_code=400, detail="Course name is required")

    course = Course(
        name=course_data.name.strip(),
        description=course_data.description,
        program_type=course_data.program_type
    )

    db.add(course)
    db.commit()
    db.refresh(course)

    return course_response(course)


@router.put("/{course_id}")
def update_course(
    course_id: int,
    course_data: CourseUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("SUPER_ADMIN"))
):
    course = db.query(Course).filter(Course.id == course_id).first()

    if not course:
        raise HTTPException(status_code=404, detail="Course not found")

    if not course_data.name.strip():
        raise HTTPException(status_code=400, detail="Course name is required")

    if course_data.status not in ["Active", "Inactive"]:
        raise HTTPException(status_code=400, detail="Invalid course status")

    course.name = course_data.name.strip()
    course.description = course_data.description
    course.program_type = course_data.program_type
    course.status = course_data.status

    db.commit()
    db.refresh(course)

    return course_response(course)


@router.delete("/{course_id}")
def deactivate_course(
    course_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("SUPER_ADMIN"))
):
    course = db.query(Course).filter(Course.id == course_id).first()

    if not course:
        raise HTTPException(status_code=404, detail="Course not found")

    course.status = "Inactive"
    db.commit()

    return {"message": "Course deactivated successfully"}


# COURSE CRITERIA AND WEIGHTS

@router.get("/{course_id}/criteria")
def get_course_criteria(
    course_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("SUPER_ADMIN"))
):
    course = db.query(Course).filter(Course.id == course_id).first()

    if not course:
        raise HTTPException(status_code=404, detail="Course not found")

    rows = db.query(CourseCriterion, Criterion).join(
        Criterion,
        CourseCriterion.criterion_id == Criterion.id
    ).filter(
        CourseCriterion.course_id == course_id
    ).all()

    return [
        {
            "criterion_id": criterion.id,
            "criterion_name": criterion.name,
            "weight": course_criterion.weight
        }
        for course_criterion, criterion in rows
    ]


@router.put("/{course_id}/criteria")
def update_course_criteria(
    course_id: int,
    data: CourseWeightsUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("SUPER_ADMIN"))
):
    course = db.query(Course).filter(Course.id == course_id).first()

    if not course:
        raise HTTPException(status_code=404, detail="Course not found")

    if not data.weights:
        raise HTTPException(status_code=400, detail="Weights are required")

    criterion_ids = [item.criterion_id for item in data.weights]

    if len(criterion_ids) != len(set(criterion_ids)):
        raise HTTPException(status_code=400, detail="Duplicate criteria are not allowed")

    if any(item.weight < 0 or item.weight > 100 for item in data.weights):
        raise HTTPException(status_code=400, detail="Weights must be between 0 and 100")

    if sum(item.weight for item in data.weights) != 100:
        raise HTTPException(status_code=400, detail="Total weight must equal 100")

    active_criteria = db.query(Criterion).filter(
        Criterion.id.in_(criterion_ids),
        Criterion.active == True
    ).all()

    if len(active_criteria) != len(criterion_ids):
        raise HTTPException(status_code=400, detail="One or more criteria are invalid or inactive")

    try:
        db.query(CourseCriterion).filter(
            CourseCriterion.course_id == course_id
        ).delete(synchronize_session=False)

        for item in data.weights:
            db.add(CourseCriterion(
                course_id=course_id,
                criterion_id=item.criterion_id,
                weight=item.weight
            ))

        db.commit()

    except Exception:
        db.rollback()
        raise HTTPException(status_code=500, detail="Failed to update course weights")

    return {"message": "Course criteria updated successfully", "total_weight": 100}


# SCHOOL COURSE OFFERINGS

@router.get("/schools/{school_id}/offerings")
def get_school_offerings(
    school_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    check_school_access(school_id, current_user)

    offerings = db.query(SchoolCourse, Course).join(
        Course,
        SchoolCourse.course_id == Course.id
    ).filter(
        SchoolCourse.school_id == school_id,
        SchoolCourse.status == "Active",
        Course.status == "Active"
    ).all()

    return [
        {
            "course_id": course.id,
            "course_name": course.name,
            "program_type": course.program_type
        }
        for school_course, course in offerings
    ]


@router.post("/schools/{school_id}/offerings/{course_id}")
def add_school_offering(
    school_id: int,
    course_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    if current_user.role not in ["SUPER_ADMIN", "SCHOOL_ADMIN"]:
        raise HTTPException(status_code=403, detail="Insufficient permissions")

    check_school_access(school_id, current_user)

    school = db.query(School).filter(
        School.id == school_id,
        School.status == "Active"
    ).first()

    course = db.query(Course).filter(
        Course.id == course_id,
        Course.status == "Active"
    ).first()

    if not school or not course:
        raise HTTPException(status_code=404, detail="School or course not found")

    offering = db.query(SchoolCourse).filter(
        SchoolCourse.school_id == school_id,
        SchoolCourse.course_id == course_id
    ).first()

    if offering:
        offering.status = "Active"
    else:
        offering = SchoolCourse(
            school_id=school_id,
            course_id=course_id,
            status="Active"
        )
        db.add(offering)

    db.commit()

    return {"message": "Course offering saved successfully"}


@router.delete("/schools/{school_id}/offerings/{course_id}")
def remove_school_offering(
    school_id: int,
    course_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    if current_user.role not in ["SUPER_ADMIN", "SCHOOL_ADMIN"]:
        raise HTTPException(status_code=403, detail="Insufficient permissions")

    check_school_access(school_id, current_user)

    offering = db.query(SchoolCourse).filter(
        SchoolCourse.school_id == school_id,
        SchoolCourse.course_id == course_id,
        SchoolCourse.status == "Active"
    ).first()

    if not offering:
        raise HTTPException(status_code=404, detail="Course offering not found")

    offering.status = "Inactive"
    db.commit()

    return {"message": "Course offering removed successfully"}
