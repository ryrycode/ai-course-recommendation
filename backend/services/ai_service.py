import os
import json
import requests

from dotenv import load_dotenv

load_dotenv()

OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions"


def generate_recommendation_explanation(
    category_results,
    course_results,
    interests=None,
    preferences=None
):
    """
    Generate AI explanations for course recommendations.

    Compatibility percentages are calculated by the
    deterministic scoring engine, never by the AI.
    """

    api_key = os.getenv("OPENROUTER_API_KEY")

    if not api_key:
        raise RuntimeError("OpenRouter API key is missing.")

    model = os.getenv("OPENROUTER_MODEL", "openrouter/free")

    system_prompt = """
You are Thinker, an educational course recommendation assistant.

Your task is to explain a student's course assessment results.

STRICT RULES:

1. Course compatibility percentages are calculated by a
   separate deterministic scoring engine. Never change them.

2. Use ONLY the courses, percentages, assessment scores,
   interests, and preferences provided in the input.

3. Explain why a course may fit the student's demonstrated
   skills based on the assessment category scores.

4. Use the student's interests and preferences to personalize
   the explanation, but do not use them to calculate or alter
   compatibility percentages.

5. Never invent schools, courses, admission requirements,
   employment guarantees, or student abilities.

6. A high compatibility score is not an admission guarantee.

7. Do not claim that a course is the student's only suitable
   option.

8. Use clear, encouraging, student-friendly English.

FORMAT YOUR RESPONSE:

Overall Assessment:
Write a short overview of the student's strongest assessment
categories.

Top Recommendations:
Explain the three highest-ranked courses. Include their exact
compatibility percentages and available schools.

Personalized Guidance:
Explain how the student's interests and preferences relate
to the recommendations.

Final Advice:
Remind the student that the results are guidance and that
they should also consider their goals and available programs.

Do not create or modify any compatibility scores.
"""

    student_data = {
        "assessment_categories": category_results,
        "course_recommendations": course_results[:5],
        "interests_and_hobbies": interests or {},
        "preferences": preferences or {}
    }

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json"
    }

    payload = {
        "model": model,
        "messages": [
            {
                "role": "system",
                "content": system_prompt
            },
            {
                "role": "user",
                "content": json.dumps(student_data)
            }
        ],
        "temperature": 0.3,
        "max_tokens": 1200,
        "stream": False
    }

    try:
        response = requests.post(
            OPENROUTER_API_URL,
            headers=headers,
            json=payload,
            timeout=60
        )

        # DEBUGGING: Display OpenRouter response in backend terminal.
        print("\n========== OPENROUTER DEBUG ==========")
        print("Model:", model)
        print("Status:", response.status_code)
        print("Response:", response.text[:3000])
        print("======================================\n")

        # Check HTTP errors before processing the response.
        if not response.ok:
            try:
                error_data = response.json()
                error_message = error_data.get("error", {}).get(
                    "message", response.text
                )
            except (ValueError, AttributeError):
                error_message = response.text

            raise RuntimeError(
                f"OpenRouter returned HTTP {response.status_code}: "
                f"{error_message}"
            )

        data = response.json()

        if data.get("error"):
            raise RuntimeError(
                data["error"].get(
                    "message",
                    "OpenRouter AI generation failed."
                )
            )

        choices = data.get("choices", [])

        if not choices:
            raise RuntimeError(
                "OpenRouter returned an empty choices list."
            )

        message = choices[0].get("message", {})
        explanation = message.get("content")

        if isinstance(explanation, list):
            explanation = "\n".join(
                item.get("text", "")
                for item in explanation
                if isinstance(item, dict)
            )

        if not explanation or not explanation.strip():
            raise RuntimeError(
                "The AI returned no explanation."
            )

        return {
            "explanation": explanation.strip(),
            "model": data.get("model", model)
        }

    except requests.Timeout as error:
        raise RuntimeError(
            "OpenRouter request timed out. Please try again."
        ) from error

    except requests.RequestException as error:
        raise RuntimeError(
            f"Could not connect to OpenRouter: {error}"
        ) from error
