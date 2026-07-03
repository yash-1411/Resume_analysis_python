# backend/app/models/resume.py
from sqlalchemy import Column, Integer, String, Text, Float, JSON, DateTime, ForeignKey, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base
import enum

class LanguageType(enum.Enum):
    ENGLISH = "english"
    KANNADA = "kannada"
    MIXED = "mixed"

class Resume(Base):
    __tablename__ = "resumes"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    filename = Column(String(255), nullable=False)
    file_path = Column(String(500), nullable=False)
    language = Column(Enum(LanguageType), default=LanguageType.ENGLISH)
    
    # Extracted Data
    raw_text = Column(Text)
    translated_text = Column(Text)  # For Kannada resumes
    parsed_data = Column(JSON)  # Structured resume data
    
    # Scores
    overall_score = Column(Float, default=0.0)
    format_score = Column(Float, default=0.0)
    content_score = Column(Float, default=0.0)
    keyword_score = Column(Float, default=0.0)
    ats_score = Column(Float, default=0.0)
    
    # AI Analysis
    recommendations = Column(JSON)
    strengths = Column(JSON)
    weaknesses = Column(JSON)
    skill_gaps = Column(JSON)
    
    # Metadata
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    user = relationship("User", back_populates="resumes")
    job_matches = relationship("JobMatch", back_populates="resume")


class JobMatch(Base):
    __tablename__ = "job_matches"
    
    id = Column(Integer, primary_key=True, index=True)
    resume_id = Column(Integer, ForeignKey("resumes.id"), nullable=False)
    job_id = Column(String(100), nullable=False)
    source = Column(String(50))  # linkedin, naukri
    
    title = Column(String(255))
    company = Column(String(255))
    location = Column(String(255))
    description = Column(Text)
    url = Column(String(500))
    salary_range = Column(String(100))
    
    match_score = Column(Float)
    matching_skills = Column(JSON)
    missing_skills = Column(JSON)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    resume = relationship("Resume", back_populates="job_matches")