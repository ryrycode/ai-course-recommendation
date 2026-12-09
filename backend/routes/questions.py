from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel

from database.dependencies import get_db
from dependencies.auth import require_roles
from models.question import Question
from models.assessment_category import AssessmentCategory
from models.setting import Setting


router = APIRouter(
    prefix="/assessment",
    tags=["Assessment"]
)


# Check whether the platform is under maintenance.
def check_maintenance_mode(db: Session):
    setting = db.query(Setting).filter(
        Setting.key == "maintenance_mode"
    ).first()

    if setting and setting.value.lower() == "true":
        raise HTTPException(
            status_code=503,
            detail="Thinker is currently under maintenance. Please try again later."
        )


# REQUEST SCHEMAS

class QuestionCreate(BaseModel):
    category_id: int
    question: str


class QuestionUpdate(BaseModel):
    category_id: int
    question: str
    status: str


class CategoryCreate(BaseModel):
    name: str
    description: str | None = None


class CategoryUpdate(BaseModel):
    name: str
    description: str | None = None
    active: bool


# RESPONSE HELPERS

def question_response(question):
    return {
        "id": question.id,
        "category_id": question.category_id,
        "category": question.category.name if question.category else None,
        "question": question.question,
        "status": question.status
    }


def category_response(category):
    return {
        "id": category.id,
        "name": category.name,
        "description": category.description,
        "active": category.active
    }


# STUDENT AND ADMIN ACCESS

@router.get("/questions")
def get_questions(db: Session = Depends(get_db)):
    check_maintenance_mode(db)

    questions = (
        db.query(Question)
        .join(AssessmentCategory)
        .filter(
            Question.status == "Active",
            AssessmentCategory.active == True
        )
        .order_by(Question.id.asc())
        .all()
    )

    return [question_response(q) for q in questions]


@router.get("/categories")
def get_categories(db: Session = Depends(get_db)):
    check_maintenance_mode(db)

    categories = (
        db.query(AssessmentCategory)
        .filter(AssessmentCategory.active == True)
        .order_by(AssessmentCategory.id.asc())
        .all()
    )

    return [category_response(c) for c in categories]


# SUPER ADMIN: QUESTION MANAGEMENT

@router.post("/questions")
def create_question(
    data: QuestionCreate,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("SUPER_ADMIN"))
):
    category = db.query(AssessmentCategory).filter(
        AssessmentCategory.id == data.category_id,
        AssessmentCategory.active == True
    ).first()

    if not category:
        raise HTTPException(status_code=404, detail="Active category not found")

    question = Question(
        category_id=data.category_id,
        question=data.question.strip(),
        status="Active"
    )

    if not question.question:
        raise HTTPException(status_code=400, detail="Question cannot be empty")

    db.add(question)
    db.commit()
    db.refresh(question)

    return question_response(question)


@router.put("/questions/{question_id}")
def update_question(
    question_id: int,
    data: QuestionUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("SUPER_ADMIN"))
):
    question = db.query(Question).filter(
        Question.id == question_id
    ).first()

    if not question:
        raise HTTPException(status_code=404, detail="Question not found")

    if data.status not in ["Active", "Inactive"]:
        raise HTTPException(status_code=400, detail="Invalid question status")

    category = db.query(AssessmentCategory).filter(
        AssessmentCategory.id == data.category_id,
        AssessmentCategory.active == True
    ).first()

    if not category:
        raise HTTPException(status_code=404, detail="Active category not found")

    if not data.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty")

    question.category_id = data.category_id
    question.question = data.question.strip()
    question.status = data.status

    db.commit()
    db.refresh(question)

    return question_response(question)


@router.delete("/questions/{question_id}")
def deactivate_question(
    question_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("SUPER_ADMIN"))
):
    question = db.query(Question).filter(
        Question.id == question_id
    ).first()

    if not question:
        raise HTTPException(status_code=404, detail="Question not found")

    question.status = "Inactive"

    db.commit()

    return {"message": "Question deactivated successfully"}


# SUPER ADMIN: CATEGORY MANAGEMENT

@router.post("/categories")
def create_category(
    data: CategoryCreate,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("SUPER_ADMIN"))
):
    name = data.name.strip()

    if not name:
        raise HTTPException(status_code=400, detail="Category name cannot be empty")

    existing = db.query(AssessmentCategory).filter(
        AssessmentCategory.name == name
    ).first()

    if existing:
        raise HTTPException(status_code=409, detail="Category already exists")

    category = AssessmentCategory(
        name=name,
        description=data.description,
        active=True
    )

    db.add(category)
    db.commit()
    db.refresh(category)

    return category_response(category)


@router.put("/categories/{category_id}")
def update_category(
    category_id: int,
    data: CategoryUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("SUPER_ADMIN"))
):
    category = db.query(AssessmentCategory).filter(
        AssessmentCategory.id == category_id
    ).first()

    if not category:
        raise HTTPException(status_code=404, detail="Category not found")

    name = data.name.strip()

    if not name:
        raise HTTPException(status_code=400, detail="Category name cannot be empty")

    duplicate = db.query(AssessmentCategory).filter(
        AssessmentCategory.name == name,
        AssessmentCategory.id != category_id
    ).first()

    if duplicate:
        raise HTTPException(status_code=409, detail="Category name already exists")

    category.name = name
    category.description = data.description
    category.active = data.active

    db.commit()
    db.refresh(category)

    return category_response(category)


@router.delete("/categories/{category_id}")
def deactivate_category(
    category_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("SUPER_ADMIN"))
):
    category = db.query(AssessmentCategory).filter(
        AssessmentCategory.id == category_id
    ).first()

    if not category:
        raise HTTPException(status_code=404, detail="Category not found")

    category.active = False

    db.commit()

    return {"message": "Category deactivated successfully"}
