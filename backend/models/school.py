from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.sql import func

from database.connection import Base


class School(Base):
    __tablename__ = "schools"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    school_code = Column(String(50), unique=True, nullable=False)
    status = Column(String(20), nullable=False, default="Active")
    created_at = Column(DateTime, server_default=func.now())