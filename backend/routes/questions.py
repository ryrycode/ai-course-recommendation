from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database.dependencies import get_db
from models.question import Question
from models.assessment_category import AssessmentCategory


router = APIRouter(
    prefix="/assessment",
    tags=["Assessment"]
)


@router.get("/questions")
def get_questions(db: Session = Depends(get_db)):
    questions = (
        db.query(Question)
        .join(
            AssessmentCategory,
            Question.category_id == AssessmentCategory.id
        )
        .filter(Question.status == "Active")
        .order_by(Question.id.asc())
        .all()
    )

    return [
        {
            "id": question.id,
            "category": question.category.name if question.category else None,
            "question": question.question
        }
        for question in questions
    ]