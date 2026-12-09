from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database.dependencies import get_db

from models.assessment_attempt import AssessmentAttempt
from models.assessment_answer import AssessmentAnswer
from models.question import Question
from models.assessment_category import AssessmentCategory
from models.school import School
from models.school_course import SchoolCourse
from models.setting import Setting

from services.recommendation import calculate_course_scores
from services.ai_service import generate_recommendation_explanation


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


# Check whether students are allowed to take the assessment.
def check_assessment_availability(db: Session):
    setting = db.query(Setting).filter(
        Setting.key == "assessment_enabled"
    ).first()

    # Assessment is enabled by default.
    if setting and setting.value.lower() != "true":
        raise HTTPException(
            status_code=403,
            detail="Assessment is currently unavailable. Please try again later."
        )


# Create a new assessment attempt.
@router.post("/attempts/")
def create_attempt(
    student_id: int,
    db: Session = Depends(get_db)
):
    check_maintenance_mode(db)
    check_assessment_availability(db)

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


# Save or update student assessment responses.
@router.post("/attempts/{attempt_id}/responses")
def submit_responses(
    attempt_id: int,
    responses: list[dict],
    db: Session = Depends(get_db)
):
    check_maintenance_mode(db)
    check_assessment_availability(db)

    attempt = db.query(AssessmentAttempt).filter(
        AssessmentAttempt.id == attempt_id
    ).first()

    if not attempt:
        raise HTTPException(
            status_code=404,
            detail="Assessment attempt not found"
        )

    if attempt.status == "Completed":
        raise HTTPException(
            status_code=400,
            detail="This assessment has already been completed."
        )

    for response in responses:
        answer = db.query(AssessmentAnswer).filter(
            AssessmentAnswer.attempt_id == attempt_id,
            AssessmentAnswer.question_id == response["question_id"]
        ).first()

        if answer:
            answer.answer = response["answer"]
            answer.score = response["score"]
        else:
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


# Mark an assessment attempt as completed.
@router.post("/attempts/{attempt_id}/complete")
def complete_attempt(
    attempt_id: int,
    db: Session = Depends(get_db)
):
    check_maintenance_mode(db)
    check_assessment_availability(db)

    attempt = db.query(AssessmentAttempt).filter(
        AssessmentAttempt.id == attempt_id
    ).first()

    if not attempt:
        raise HTTPException(
            status_code=404,
            detail="Assessment attempt not found"
        )

    if attempt.status == "Completed":
        raise HTTPException(
            status_code=400,
            detail="This assessment has already been completed."
        )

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


# Retrieve assessment results and course recommendations.
@router.get("/attempts/{attempt_id}/results")
def get_attempt_results(
    attempt_id: int,
    db: Session = Depends(get_db)
):
    check_maintenance_mode(db)

    attempt = db.query(AssessmentAttempt).filter(
        AssessmentAttempt.id == attempt_id
    ).first()

    if not attempt:
        raise HTTPException(
            status_code=404,
            detail="Assessment attempt not found"
        )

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

    # Calculate course compatibility using database weights.
    course_results = calculate_course_scores(
        db,
        category_results
    )

    # Retrieve active schools offering each recommended course.
    course_ids = [
        course["course_id"]
        for course in course_results
    ]

    school_results = []

    if course_ids:
        school_results = (
            db.query(SchoolCourse, School)
            .join(
                School,
                SchoolCourse.school_id == School.id
            )
            .filter(
                SchoolCourse.course_id.in_(course_ids),
                SchoolCourse.status == "Active",
                School.status == "Active"
            )
            .all()
        )

    schools_by_course = {}

    for school_course, school in school_results:
        if school_course.course_id not in schools_by_course:
            schools_by_course[school_course.course_id] = []

        schools_by_course[school_course.course_id].append({
            "school_id": school.id,
            "school": school.name,
            "school_code": school.school_code
        })

    # Attach available schools to each recommended course.
    for course in course_results:
        course["schools"] = schools_by_course.get(
            course["course_id"],
            []
        )

    return {
        "attempt_id": attempt.id,
        "status": attempt.status,
        "categories": category_results,
        "courses": course_results
    }


# Generate an AI explanation using official assessment results.
@router.post("/attempts/{attempt_id}/explanation")
def get_ai_explanation(
    attempt_id: int,
    payload: dict,
    db: Session = Depends(get_db)
):
    check_maintenance_mode(db)

    results = get_attempt_results(attempt_id, db)

    try:
        ai_result = generate_recommendation_explanation(
            category_results=results["categories"],
            course_results=results["courses"],
            interests=payload.get("interests", {}),
            preferences=payload.get("preferences", {})
        )

        return {
            "attempt_id": attempt_id,
            "explanation": ai_result["explanation"],
            "model": ai_result["model"]
        }

    except RuntimeError as error:
        raise HTTPException(
            status_code=502,
            detail=str(error)
        )
