from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from services.email_service import send_recommendation_email

router = APIRouter(prefix="/email", tags=["Email"])


class RecommendationEmailRequest(BaseModel):
    recipient_email: str
    student_name: str
    recommendation: str


@router.post("/send-result")
async def send_result(data: RecommendationEmailRequest):
    try:
        result = await send_recommendation_email(
            recipient_email=data.recipient_email,
            student_name=data.student_name,
            recommendation=data.recommendation,
        )

        return {
            "success": True,
            "message": "Recommendation email sent successfully.",
            "email_id": result.get("id"),
        }

    except ValueError as error:
        raise HTTPException(
            status_code=500,
            detail=str(error),
        )

    except Exception as error:
        raise HTTPException(
            status_code=502,
            detail=f"Failed to send email: {str(error)}",
        )
