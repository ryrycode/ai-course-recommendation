from sqlalchemy import Column, Integer, String, Text, Boolean
from sqlalchemy.orm import relationship

from database.connection import Base


class AssessmentCategory(Base):
    __tablename__ = "assessment_categories"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False)
    description = Column(Text)
    active = Column(Boolean, nullable=False, default=True)

    questions = relationship("Question", back_populates="category")