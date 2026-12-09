import os
import httpx
from dotenv import load_dotenv

load_dotenv()

RESEND_API_KEY = os.getenv("RESEND_API_KEY")

RESEND_API_URL = "https://api.resend.com/emails"


async def send_recommendation_email(
    recipient_email: str,
    student_name: str,
    recommendation: str,
):
    if not RESEND_API_KEY:
        raise ValueError("RESEND_API_KEY is not configured.")

    payload = {
        "from": "Thinker <onboarding@resend.dev>",
        "to": [recipient_email],
        "subject": "Your Thinker Course Recommendation Results",
        "html": f"""
            <h2>Hello, {student_name}!</h2>
            <p>Your Thinker assessment results are ready.</p>
            <p>Your top course recommendation is:</p>
            <h3>{recommendation}</h3>
            <p>Thank you for using Thinker!</p>
        """,
    }

    headers = {
        "Authorization": f"Bearer {RESEND_API_KEY}",
        "Content-Type": "application/json",
    }

    async with httpx.AsyncClient(timeout=30.0) as client:
        response = await client.post(
            RESEND_API_URL,
            json=payload,
            headers=headers,
        )

    if response.status_code not in (200, 201):
        raise Exception(
            f"Resend API error: {response.text}"
        )

    return response.json()
