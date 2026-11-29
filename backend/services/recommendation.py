from collections import defaultdict


COURSE_PROFILES = {
    "Bachelor of Science in Information Technology": {
        "Analytical & Logical": 1.00,
        "Verbal & Linguistic": 0.50,
        "Quantitative & Numerical": 0.90,
        "Spatial & Mechanical": 0.60,
        "Interpersonal & Emotional": 0.50,
        "Organizational & Detail-Oriented": 0.90,
    },

    "Bachelor of Science in Computer Science": {
        "Analytical & Logical": 1.00,
        "Verbal & Linguistic": 0.40,
        "Quantitative & Numerical": 1.00,
        "Spatial & Mechanical": 0.70,
        "Interpersonal & Emotional": 0.40,
        "Organizational & Detail-Oriented": 0.80,
    },

    "Bachelor of Science in Business Administration": {
        "Analytical & Logical": 0.70,
        "Verbal & Linguistic": 0.90,
        "Quantitative & Numerical": 0.80,
        "Spatial & Mechanical": 0.30,
        "Interpersonal & Emotional": 1.00,
        "Organizational & Detail-Oriented": 1.00,
    },
}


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


def calculate_course_scores(category_results):
    """
    Compare the student's category scores against
    each course profile and calculate a compatibility score.
    """

    course_results = []

    for course_name, profile in COURSE_PROFILES.items():

        weighted_score = 0
        total_weight = 0

        for category in profile:
            student_score = next(
                (
                    result["percentage"]
                    for result in category_results
                    if result["category"] == category
                ),
                0
            )

            weight = profile[category]

            weighted_score += student_score * weight
            total_weight += weight

        compatibility = round(
            weighted_score / total_weight
        )

        course_results.append({
            "course": course_name,
            "compatibility": compatibility
        })

    course_results.sort(
        key=lambda item: item["compatibility"],
        reverse=True
    )

    return course_results