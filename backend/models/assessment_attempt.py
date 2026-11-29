from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.sql import func

from database.connection import Base


class AssessmentAttempt(Base):
    __tablename__ = "assessment_attempts"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(
        Integer,
        ForeignKey("students.id"),
        nullable=False
    )
    status = Column(
        String(20),
        nullable=False,
        default="In Progress"
    )
    started_at = Column(DateTime, server_default=func.now())
    completed_at = Column(DateTime)