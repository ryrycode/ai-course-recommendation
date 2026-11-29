from services.recommendation import (
    calculate_category_scores,
    calculate_course_scores,
)


answers = [
    {"category": "Analytical & Logical", "score": 5},
    {"category": "Analytical & Logical", "score": 4},
    {"category": "Analytical & Logical", "score": 5},
    {"category": "Analytical & Logical", "score": 4},
    {"category": "Analytical & Logical", "score": 5},

    {"category": "Verbal & Linguistic", "score": 3},
    {"category": "Verbal & Linguistic", "score": 4},
    {"category": "Verbal & Linguistic", "score": 3},
    {"category": "Verbal & Linguistic", "score": 4},
    {"category": "Verbal & Linguistic", "score": 3},

    {"category": "Quantitative & Numerical", "score": 5},
    {"category": "Quantitative & Numerical", "score": 5},
    {"category": "Quantitative & Numerical", "score": 4},
    {"category": "Quantitative & Numerical", "score": 5},
    {"category": "Quantitative & Numerical", "score": 4},

    {"category": "Spatial & Mechanical", "score": 3},
    {"category": "Spatial & Mechanical", "score": 4},
    {"category": "Spatial & Mechanical", "score": 3},
    {"category": "Spatial & Mechanical", "score": 4},
    {"category": "Spatial & Mechanical", "score": 3},

    {"category": "Interpersonal & Emotional", "score": 3},
    {"category": "Interpersonal & Emotional", "score": 4},
    {"category": "Interpersonal & Emotional", "score": 3},
    {"category": "Interpersonal & Emotional", "score": 4},
    {"category": "Interpersonal & Emotional", "score": 3},

    {"category": "Organizational & Detail-Oriented", "score": 5},
    {"category": "Organizational & Detail-Oriented", "score": 4},
    {"category": "Organizational & Detail-Oriented", "score": 5},
    {"category": "Organizational & Detail-Oriented", "score": 4},
    {"category": "Organizational & Detail-Oriented", "score": 5},
]


category_results = calculate_category_scores(answers)

course_results = calculate_course_scores(category_results)


print("\nCATEGORY RESULTS")
print("----------------")

for result in category_results:
    print(
        f"{result['category']}: "
        f"{result['percentage']}%"
    )


print("\nCOURSE RESULTS")
print("--------------")

for result in course_results:
    print(
        f"{result['course']}: "
        f"{result['compatibility']}%"
    )


print("\nRECOMMENDED COURSE")
print("------------------")
print(course_results[0]["course"])