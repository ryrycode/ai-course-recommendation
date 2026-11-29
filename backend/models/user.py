from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.sql import func

from database.connection import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    email = Column(String(255), unique=True, nullable=False)
    password_hash = Column(String, nullable=False)
    role = Column(String(50), nullable=False)
    school_id = Column(
        Integer,
        ForeignKey("schools.id"),
        nullable=True
    )
    status = Column(String(20), nullable=False, default="Active")
    created_at = Column(DateTime, server_default=func.now())