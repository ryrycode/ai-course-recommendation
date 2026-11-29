from sqlalchemy import Column, Integer, String, ForeignKey

from database.connection import Base


class AssessmentAnswer(Base):
    __tablename__ = "assessment_answers"

    id = Column(Integer, primary_key=True, index=True)
    attempt_id = Column(
        Integer,
        ForeignKey("assessment_attempts.id"),
        nullable=False
    )
    question_id = Column(
        Integer,
        ForeignKey("questions.id"),
        nullable=False
    )
    answer = Column(String(50), nullable=False)
    score = Column(Integer, nullable=False)