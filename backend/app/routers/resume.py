# backend/app/routers/resume.py
from fastapi import APIRouter, UploadFile, File, HTTPException, Depends, BackgroundTasks
from fastapi.responses import JSONResponse
from typing import Optional
import shutil
from pathlib import Path
import uuid
import logging

from app.config import settings
from app.services.resume_parser import ResumeParser
from app.services.ai_analyzer import AIAnalyzer
from app.services.job_scraper import JobScraper
from app.models.resume import Resume
from app.database import get_db
from sqlalchemy.ext.asyncio import AsyncSession

logger = logging.getLogger(__name__)
router = APIRouter()

# Initialize services
resume_parser = ResumeParser()
ai_analyzer = AIAnalyzer()
job_scraper = JobScraper()


@router.post("/upload")
async def upload_resume(
    file: UploadFile = File(...),
    target_role: Optional[str] = None,
    job_description: Optional[str] = None,
    db: AsyncSession = Depends(get_db)
):
    """Upload and analyze a resume"""
    
    # Validate file type
    allowed_types = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail="Only PDF and DOCX files are allowed"
        )
    
    # Validate file size
    file_size = 0
    content = await file.read()
    file_size = len(content)
    await file.seek(0)
    
    if file_size > settings.MAX_FILE_SIZE:
        raise HTTPException(
            status_code=400,
            detail=f"File size exceeds maximum limit of {settings.MAX_FILE_SIZE // (1024*1024)}MB"
        )
    
    # Save file
    file_id = str(uuid.uuid4())
    file_extension = Path(file.filename).suffix
    file_path = Path(settings.UPLOAD_DIR) / f"{file_id}{file_extension}"
    file_path.parent.mkdir(parents=True, exist_ok=True)
    
    with open(file_path, "wb") as buffer:
        buffer.write(content)
    
    try:
        # Parse resume
        logger.info(f"Parsing resume: {file.filename}")
        parsed_result = await resume_parser.parse_resume(str(file_path))
        
        # Analyze with AI
        logger.info("Analyzing resume with AI")
        analysis = await ai_analyzer.analyze_resume(
            parsed_result['parsed_data'],
            target_role,
            job_description
        )
        
        # Fetch matching jobs
        logger.info("Fetching matching jobs")
        skills = []
        for category, skill_list in parsed_result['parsed_data'].get('skills', {}).items():
            skills.extend(skill_list)
        
        jobs = {}
        if skills:
            all_jobs = await job_scraper.search_jobs(
                skills=skills[:5],
                title=target_role,
                experience_years=parsed_result['parsed_data'].get('total_experience_years', 0)
            )
            
            # Match jobs with resume
            all_job_list = []
            for source, job_list in all_jobs.items():
                all_job_list.extend(job_list)
            
            matched_jobs = await job_scraper.match_jobs_with_resume(
                all_job_list,
                parsed_result['parsed_data']
            )
            jobs = matched_jobs[:20]  # Top 20 matches
        
        return {
            "success": True,
            "file_id": file_id,
            "language": parsed_result['language'],
            "parsed_data": parsed_result['parsed_data'],
            "analysis": analysis,
            "matching_jobs": jobs
        }
        
    except Exception as e:
        logger.error(f"Error processing resume: {e}")
        # Clean up file on error
        if file_path.exists():
            file_path.unlink()
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/analyze")
async def analyze_resume_text(
    resume_text: str,
    target_role: Optional[str] = None,
    job_description: Optional[str] = None
):
    """Analyze resume from text input"""
    
    if len(resume_text) < 100:
        raise HTTPException(
            status_code=400,
            detail="Resume text is too short"
        )
    
    try:
        # Parse text directly
        parsed_data = await resume_parser._extract_information(
            resume_text,
            resume_parser._detect_language(resume_text)
        )
        
        # Analyze
        analysis = await ai_analyzer.analyze_resume(
            parsed_data,
            target_role,
            job_description
        )
        
        return {
            "success": True,
            "parsed_data": parsed_data,
            "analysis": analysis
        }
        
    except Exception as e:
        logger.error(f"Error analyzing resume: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/score")
async def get_resume_score(
    file: UploadFile = File(...),
    job_description: Optional[str] = None
):
    """Get quick resume score without full analysis"""
    
    # Save temporarily
    file_id = str(uuid.uuid4())
    file_extension = Path(file.filename).suffix
    file_path = Path(settings.UPLOAD_DIR) / f"temp_{file_id}{file_extension}"
    
    content = await file.read()
    with open(file_path, "wb") as buffer:
        buffer.write(content)
    
    try:
        parsed_result = await resume_parser.parse_resume(str(file_path))
        analysis = await ai_analyzer.analyze_resume(
            parsed_result['parsed_data'],
            job_description=job_description
        )
        
        return {
            "overall_score": analysis['overall_score'],
            "scores": analysis['scores'],
            "quick_tips": analysis['recommendations'][:3]
        }
        
    finally:
        # Clean up temp file
        if file_path.exists():
            file_path.unlink()


@router.get("/templates")
async def get_resume_templates():
    """Get available resume templates"""
    from app.services.resume_builder import ResumeBuilder
    builder = ResumeBuilder()
    return await builder.get_all_templates()