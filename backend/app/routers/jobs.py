# backend/app/routers/jobs.py
from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional
import logging

from app.services.job_scraper import JobScraper

logger = logging.getLogger(__name__)
router = APIRouter()

job_scraper = JobScraper()


@router.get("/search")
async def search_jobs(
    skills: str = Query(..., description="Comma-separated skills"),
    title: Optional[str] = Query(None, description="Job title"),
    location: str = Query("India", description="Location"),
    experience: float = Query(0, description="Years of experience")
):
    """Search for jobs matching skills"""
    
    skill_list = [s.strip() for s in skills.split(",") if s.strip()]
    
    if not skill_list:
        raise HTTPException(status_code=400, detail="At least one skill is required")
    
    try:
        jobs = await job_scraper.search_jobs(
            skills=skill_list,
            title=title,
            location=location,
            experience_years=experience
        )
        
        # Flatten results
        all_jobs = []
        for source, job_list in jobs.items():
            for job in job_list:
                job['source'] = source
                all_jobs.append(job)
        
        return {
            "total": len(all_jobs),
            "jobs": all_jobs,
            "sources": list(jobs.keys())
        }
        
    except Exception as e:
        logger.error(f"Job search error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/match")
async def match_jobs_with_resume(
    resume_data: dict,
    location: str = "India"
):
    """Find and rank jobs matching resume"""
    
    skills = []
    for category, skill_list in resume_data.get('skills', {}).items():
        skills.extend(skill_list)
    
    if not skills:
        raise HTTPException(status_code=400, detail="No skills found in resume")
    
    # Get current title for better matching
    title = None
    if resume_data.get('experience'):
        title = resume_data['experience'][0].get('title')
    
    # Search jobs
    jobs = await job_scraper.search_jobs(
        skills=skills[:10],
        title=title,
        location=location,
        experience_years=resume_data.get('total_experience_years', 0)
    )
    
    # Flatten and match
    all_jobs = []
    for source, job_list in jobs.items():
        all_jobs.extend(job_list)
    
    matched = await job_scraper.match_jobs_with_resume(all_jobs, resume_data)
    
    return {
        "total_found": len(all_jobs),
        "matched_jobs": matched[:30],
        "top_skills_matched": list(set(
            skill for job in matched[:10] 
            for skill in job.get('matching_skills', [])
        ))[:10]
    }


@router.get("/trending")
async def get_trending_jobs(
    location: str = "Bangalore"
):
    """Get trending job roles"""
    
    trending_skills = [
        "python", "react", "aws", "machine learning",
        "data science", "devops", "kubernetes"
    ]
    
    jobs = await job_scraper.search_jobs(
        skills=trending_skills[:3],
        location=location
    )
    
    all_jobs = []
    for source, job_list in jobs.items():
        all_jobs.extend(job_list[:5])
    
    return {
        "trending_jobs": all_jobs,
        "trending_skills": trending_skills
    }