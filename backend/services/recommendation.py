from collections import defaultdict

from models.course import Course
from models.criterion import Criterion
from models.course_criterion import CourseCriterion


def calculate_category_scores(answers):
    """
    Calculate the average score and percentage
    for each assessment category.
    """

    category_scores = defaultdict(list)

    for answer in answers:
        category = answer["category"]
        score = answer["score"]

        category_scores[category].append(score)

    results = []

    for category, scores in category_scores.items():
        average_score = sum(scores) / len(scores)
        percentage = round((average_score / 5) * 100)

        results.append({
            "category": category,
            "score": round(average_score, 2),
            "percentage": percentage
        })

    results.sort(
        key=lambda item: item["percentage"],
        reverse=True
    )

    return results


def calculate_course_scores(db, category_results):
    """
    Calculate course compatibility using course-specific
    weights stored in the database.

    Compatibility is based ONLY on Skills Assessment scores.
    """

    student_scores = {
        result["category"]: result["percentage"]
        for result in category_results
    }

    course_records = (
        db.query(
            Course,
            Criterion.name,
            CourseCriterion.weight
        )
        .join(
            CourseCriterion,
            CourseCriterion.course_id == Course.id
        )
        .join(
            Criterion,
            Criterion.id == CourseCriterion.criterion_id
        )
        .filter(
            Course.status == "Active",
            Criterion.active.is_(True)
        )
        .all()
    )

    course_profiles = {}

    for course, criterion_name, weight in course_records:

        if course.id not in course_profiles:
            course_profiles[course.id] = {
                "course_id": course.id,
                "course": course.name,
                "program_type": course.program_type,
                "weighted_score": 0,
                "total_weight": 0
            }

        student_score = student_scores.get(criterion_name, 0)

        course_profiles[course.id]["weighted_score"] += (
            student_score * weight
        )

        course_profiles[course.id]["total_weight"] += weight

    course_results = []

    for profile in course_profiles.values():

        total_weight = profile["total_weight"]

        if total_weight == 0:
            continue

        compatibility = round(
            profile["weighted_score"] / total_weight
        )

        course_results.append({
            "course_id": profile["course_id"],
            "course": profile["course"],
            "program_type": profile["program_type"],
            "compatibility": compatibility
        })

    course_results.sort(
        key=lambda item: item["compatibility"],
        reverse=True
    )

    return course_results
