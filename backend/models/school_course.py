from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.sql import func

from database.connection import Base


class SchoolCourse(Base):
    __tablename__ = "school_courses"

    id = Column(Integer, primary_key=True, index=True)
    school_id = Column(
        Integer,
        ForeignKey("schools.id"),
        nullable=False
    )
    course_id = Column(
        Integer,
        ForeignKey("courses.id"),
        nullable=False
    )
    status = Column(String(20), nullable=False, default="Active")
    created_at = Column(DateTime, server_default=func.now())