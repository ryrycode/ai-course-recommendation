from datetime import datetime

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database.dependencies import get_db
from models.assessment_attempt import AssessmentAttempt
from models.assessment_answer import AssessmentAnswer
from models.question import Question
from models.assessment_category import AssessmentCategory


router = APIRouter(
    prefix="/assessment",
    tags=["Assessment"]
)


@router.post("/attempts/")
def create_attempt(
    student_id: int,
    db: Session = Depends(get_db)
):
    attempt = AssessmentAttempt(
        student_id=student_id
    )

    db.add(attempt)
    db.commit()
    db.refresh(attempt)

    return {
        "id": attempt.id,
        "student_id": attempt.student_id,
        "status": attempt.status,
        "message": "Assessment attempt created successfully"
    }


@router.post("/attempts/{attempt_id}/responses")
def submit_responses(
    attempt_id: int,
    responses: list[dict],
    db: Session = Depends(get_db)
):
    attempt = db.query(AssessmentAttempt).filter(
        AssessmentAttempt.id == attempt_id
    ).first()

    if not attempt:
        return {
            "message": "Assessment attempt not found"
        }

    for response in responses:
        answer = AssessmentAnswer(
            attempt_id=attempt_id,
            question_id=response["question_id"],
            answer=response["answer"],
            score=response["score"]
        )

        db.add(answer)

    db.commit()

    return {
        "attempt_id": attempt_id,
        "message": "Assessment responses saved successfully"
    }


@router.post("/attempts/{attempt_id}/complete")
def complete_attempt(
    attempt_id: int,
    db: Session = Depends(get_db)
):
    attempt = db.query(AssessmentAttempt).filter(
        AssessmentAttempt.id == attempt_id
    ).first()

    if not attempt:
        return {
            "message": "Assessment attempt not found"
        }

    attempt.status = "Completed"
    attempt.completed_at = datetime.now()

    db.commit()
    db.refresh(attempt)

    return {
        "attempt_id": attempt.id,
        "status": attempt.status,
        "completed_at": attempt.completed_at,
        "message": "Assessment completed successfully"
    }


@router.get("/attempts/{attempt_id}/results")
def get_attempt_results(
    attempt_id: int,
    db: Session = Depends(get_db)
):
    attempt = db.query(AssessmentAttempt).filter(
        AssessmentAttempt.id == attempt_id
    ).first()

    if not attempt:
        return {
            "message": "Assessment attempt not found"
        }

    results = (
        db.query(
            AssessmentCategory.name,
            AssessmentAnswer.score
        )
        .join(
            Question,
            AssessmentAnswer.question_id == Question.id
        )
        .join(
            AssessmentCategory,
            Question.category_id == AssessmentCategory.id
        )
        .filter(
            AssessmentAnswer.attempt_id == attempt_id
        )
        .all()
    )

    category_scores = {}

    for category_name, score in results:
        if category_name not in category_scores:
            category_scores[category_name] = []

        category_scores[category_name].append(score)

    category_results = []

    for category_name, scores in category_scores.items():
        average_score = sum(scores) / len(scores)

        percentage = round((average_score / 5) * 100)

        category_results.append({
            "category": category_name,
            "score": round(average_score, 2),
            "percentage": percentage
        })

    category_results.sort(
        key=lambda item: item["percentage"],
        reverse=True
    )

    return {
        "attempt_id": attempt.id,
        "status": attempt.status,
        "categories": category_results
    }