from sqlalchemy import Column, Integer, ForeignKey

from database.connection import Base


class CourseCriterion(Base):
    __tablename__ = "course_criteria"

    id = Column(Integer, primary_key=True, index=True)
    course_id = Column(
        Integer,
        ForeignKey("courses.id"),
        nullable=False
    )
    criterion_id = Column(
        Integer,
        ForeignKey("criteria.id"),
        nullable=False
    )
    weight = Column(Integer, nullable=False)