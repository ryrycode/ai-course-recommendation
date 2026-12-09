from sqlalchemy import Column, Integer, String, Text, DateTime
from sqlalchemy.sql import func

from database.connection import Base


class Course(Base):
    __tablename__ = "courses"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    description = Column(Text)

    program_type = Column(
        String(50),
        nullable=False,
        default="Bachelor's Degree"
    )

    status = Column(String(20), nullable=False, default="Active")
    created_at = Column(DateTime, server_default=func.now())
