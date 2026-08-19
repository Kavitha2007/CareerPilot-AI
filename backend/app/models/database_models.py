from sqlalchemy import Column, Integer, String, Text, DateTime, JSON, ForeignKey
from sqlalchemy.sql import func
from app.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(100), nullable=False)
    email = Column(String(200), unique=True, nullable=False, index=True)
    hashed_password = Column(String(200), nullable=False)
    phone = Column(String(20), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class AnalysisRecord(Base):
    __tablename__ = "analysis_records"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    student_name = Column(String(100), nullable=False)
    education = Column(String(100), nullable=False)
    degree = Column(String(100), nullable=False)
    year = Column(Integer, nullable=False)
    career_goal = Column(String(200), nullable=False)
    profile_data = Column(JSON, nullable=True)
    skill_analysis_data = Column(JSON, nullable=True)
    career_recommendations_data = Column(JSON, nullable=True)
    selected_career_data = Column(JSON, nullable=True)
    learning_roadmap_data = Column(JSON, nullable=True)
    readiness_score = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
