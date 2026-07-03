# backend/app/routers/builder.py
from fastapi import APIRouter, HTTPException
from fastapi.responses import Response
from typing import Optional
from pydantic import BaseModel
import logging

from app.services.resume_builder import ResumeBuilder
from app.services.cover_letter_generator import CoverLetterGenerator

logger = logging.getLogger(__name__)
router = APIRouter()

resume_builder = ResumeBuilder()
cover_letter_gen = CoverLetterGenerator()


class ResumeData(BaseModel):
    name: str
    title: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    location: Optional[str] = None
    linkedin: Optional[str] = None
    github: Optional[str] = None
    website: Optional[str] = None
    summary: Optional[str] = None
    experience: Optional[list] = []
    education: Optional[list] = []
    skills: Optional[dict] = {}
    certifications: Optional[list] = []
    projects: Optional[list] = []
    languages: Optional[list] = []


class CoverLetterRequest(BaseModel):
    resume_data: dict
    job_details: dict
    tone: Optional[str] = "professional"
    custom_points: Optional[list] = None


@router.post("/resume/generate")
async def generate_resume(
    data: ResumeData,
    template: str = "modern",
    format: str = "pdf"
):
    """Generate resume from data"""
    
    if format not in ['pdf', 'html']:
        raise HTTPException(status_code=400, detail="Format must be 'pdf' or 'html'")
    
    try:
        result = await resume_builder.generate_resume(
            data.dict(),
            template_name=template,
            output_format=format
        )
        
        if format == 'pdf':
            return Response(
                content=result,
                media_type="application/pdf",
                headers={
                    "Content-Disposition": f"attachment; filename={data.name.replace(' ', '_')}_resume.pdf"
                }
            )
        else:
            return Response(
                content=result,
                media_type="text/html"
            )
            
    except Exception as e:
        logger.error(f"Resume generation error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/resume/templates")
async def list_templates():
    """List available resume templates"""
    return await resume_builder.get_all_templates()


@router.post("/resume/preview")
async def preview_resume(
    data: ResumeData,
    template: str = "modern"
):
    """Preview resume as HTML"""
    
    html = await resume_builder.preview_template(template, data.dict())
    return {"html": html}


@router.post("/cover-letter/generate")
async def generate_cover_letter(request: CoverLetterRequest):
    """Generate cover letter"""
    
    try:
        result = await cover_letter_gen.generate(
            resume_data=request.resume_data,
            job_details=request.job_details,
            tone=request.tone,
            custom_points=request.custom_points
        )
        
        return {
            "success": True,
            "content": result['content'],
            "preview_html": result['template_data']
        }
        
    except Exception as e:
        logger.error(f"Cover letter generation error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/cover-letter/download")
async def download_cover_letter(request: CoverLetterRequest):
    """Generate and download cover letter as PDF"""
    
    try:
        result = await cover_letter_gen.generate(
            resume_data=request.resume_data,
            job_details=request.job_details,
            tone=request.tone,
            custom_points=request.custom_points
        )
        
        pdf_bytes = await cover_letter_gen.generate_pdf(result)
        
        return Response(
            content=pdf_bytes,
            media_type="application/pdf",
            headers={
                "Content-Disposition": "attachment; filename=cover_letter.pdf"
            }
        )
        
    except Exception as e:
        logger.error(f"Cover letter PDF error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/cover-letter/variations")
async def generate_cover_letter_variations(
    resume_data: dict,
    job_details: dict,
    count: int = 3
):
    """Generate multiple cover letter variations"""
    
    if count > 5:
        count = 5
    
    try:
        variations = await cover_letter_gen.generate_variations(
            resume_data,
            job_details,
            count
        )
        
        return {
            "success": True,
            "variations": variations
        }
        
    except Exception as e:
        logger.error(f"Variations error: {e}")
        raise HTTPException(status_code=500, detail=str(e))