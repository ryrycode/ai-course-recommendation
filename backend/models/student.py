from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.sql import func

from database.connection import Base


class Student(Base):
    __tablename__ = "students"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), nullable=False)
    school_id = Column(
        Integer,
        ForeignKey("schools.id"),
        nullable=False
    )
    created_at = Column(DateTime, server_default=func.now())