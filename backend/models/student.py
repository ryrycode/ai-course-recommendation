from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.sql import func

from database.connection import Base


class Student(Base):
    __tablename__ = "students"

    id = Column(Integer, primary_key=True, index=True)

    full_name = Column(String(255), nullable=False)
    email = Column(String(255), nullable=False)

    # Student's originating senior high school
    current_school = Column(String(255), nullable=False)

    strand = Column(String(100), nullable=False)
    college_year = Column(Integer, nullable=False)

    # Institution responsible for managing this student record
    school_id = Column(
        Integer,
        ForeignKey("schools.id"),
        nullable=True
    )

    created_at = Column(DateTime, server_default=func.now())
