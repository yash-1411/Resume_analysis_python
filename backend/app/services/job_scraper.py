# backend/app/services/job_scraper.py
import asyncio
import httpx
from typing import List, Dict, Any, Optional
from bs4 import BeautifulSoup
from playwright.async_api import async_playwright
import logging
import json
import re
from datetime import datetime, timedelta
import redis.asyncio as redis

from app.config import settings

logger = logging.getLogger(__name__)

class JobScraper:
    def __init__(self):
        self.redis_client = None
        self.cache_ttl = 3600  # 1 hour cache
    
    async def init_redis(self):
        if not self.redis_client:
            self.redis_client = await redis.from_url(settings.REDIS_URL)
    
    async def search_jobs(
        self,
        skills: List[str],
        title: Optional[str] = None,
        location: str = "India",
        experience_years: float = 0
    ) -> Dict[str, List[Dict[str, Any]]]:
        """Search jobs from multiple sources"""
        
        await self.init_redis()
        
        # Create cache key
        cache_key = f"jobs:{':'.join(sorted(skills))}:{title}:{location}"
        
        # Check cache
        cached = await self.redis_client.get(cache_key)
        if cached:
            logger.info("Returning cached job results")
            return json.loads(cached)
        
        # Search from different sources
        results = {
            'linkedin': [],
            'naukri': [],
            'indeed': []
        }
        
        # Run scrapers concurrently
        tasks = [
            self._search_linkedin(skills, title, location),
            self._search_naukri(skills, title, location, experience_years),
            self._search_indeed(skills, title, location)
        ]
        
        linkedin_jobs, naukri_jobs, indeed_jobs = await asyncio.gather(
            *tasks, return_exceptions=True
        )
        
        if not isinstance(linkedin_jobs, Exception):
            results['linkedin'] = linkedin_jobs
        if not isinstance(naukri_jobs, Exception):
            results['naukri'] = naukri_jobs
        if not isinstance(indeed_jobs, Exception):
            results['indeed'] = indeed_jobs
        
        # Cache results
        await self.redis_client.setex(
            cache_key, 
            self.cache_ttl, 
            json.dumps(results)
        )
        
        return results
    
    async def _search_linkedin(
        self,
        skills: List[str],
        title: Optional[str],
        location: str
    ) -> List[Dict[str, Any]]:
        """Scrape LinkedIn jobs using Playwright"""
        
        jobs = []
        search_query = title or ' '.join(skills[:3])
        
        try:
            async with async_playwright() as p:
                browser = await p.chromium.launch(headless=True)
                context = await browser.new_context(
                    user_agent='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
                )
                page = await context.new_page()
                
                # LinkedIn job search URL
                url = f"https://www.linkedin.com/jobs/search/?keywords={search_query}&location={location}"
                
                await page.goto(url, wait_until='networkidle')
                await page.wait_for_timeout(2000)
                
                # Scroll to load more jobs
                for _ in range(3):
                    await page.evaluate('window.scrollTo(0, document.body.scrollHeight)')
                    await page.wait_for_timeout(1000)
                
                # Parse job listings
                job_cards = await page.query_selector_all('.base-card')
                
                for card in job_cards[:20]:  # Limit to 20 jobs
                    try:
                        title_elem = await card.query_selector('.base-search-card__title')
                        company_elem = await card.query_selector('.base-search-card__subtitle')
                        location_elem = await card.query_selector('.job-search-card__location')
                        link_elem = await card.query_selector('a.base-card__full-link')
                        
                        if title_elem and company_elem:
                            job = {
                                'source': 'linkedin',
                                'title': await title_elem.inner_text(),
                                'company': await company_elem.inner_text(),
                                'location': await location_elem.inner_text() if location_elem else location,
                                'url': await link_elem.get_attribute('href') if link_elem else None,
                                'posted_date': None,
                                'scraped_at': datetime.now().isoformat()
                            }
                            jobs.append(job)
                    except:
                        continue
                
                await browser.close()
                
        except Exception as e:
            logger.error(f"LinkedIn scraping error: {e}")
        
        return jobs
    
    async def _search_naukri(
        self,
        skills: List[str],
        title: Optional[str],
        location: str,
        experience_years: float
    ) -> List[Dict[str, Any]]:
        """Scrape Naukri.com jobs"""
        
        jobs = []
        search_query = title or '-'.join(skills[:3])
        exp_min = int(experience_years)
        exp_max = exp_min + 3
        
        try:
            async with async_playwright() as p:
                browser = await p.chromium.launch(headless=True)
                page = await browser.new_page()
                
                # Naukri job search URL
                url = f"https://www.naukri.com/{search_query}-jobs-in-{location.lower().replace(' ', '-')}?experience={exp_min}-{exp_max}"
                
                await page.goto(url, wait_until='networkidle')
                await page.wait_for_timeout(3000)
                
                # Parse job listings
                job_cards = await page.query_selector_all('.jobTuple')
                
                for card in job_cards[:20]:
                    try:
                        title_elem = await card.query_selector('.title')
                        company_elem = await card.query_selector('.companyInfo')
                        location_elem = await card.query_selector('.location')
                        exp_elem = await card.query_selector('.experience')
                        salary_elem = await card.query_selector('.salary')
                        link_elem = await card.query_selector('a.title')
                        
                        if title_elem and company_elem:
                            job = {
                                'source': 'naukri',
                                'title': await title_elem.inner_text(),
                                'company': await company_elem.inner_text(),
                                'location': await location_elem.inner_text() if location_elem else location,
                                'experience': await exp_elem.inner_text() if exp_elem else None,
                                'salary': await salary_elem.inner_text() if salary_elem else None,
                                'url': await link_elem.get_attribute('href') if link_elem else None,
                                'scraped_at': datetime.now().isoformat()
                            }
                            jobs.append(job)
                    except:
                        continue
                
                await browser.close()
                
        except Exception as e:
            logger.error(f"Naukri scraping error: {e}")
        
        return jobs
    
    async def _search_indeed(
        self,
        skills: List[str],
        title: Optional[str],
        location: str
    ) -> List[Dict[str, Any]]:
        """Scrape Indeed jobs"""
        
        jobs = []
        search_query = title or ' '.join(skills[:3])
        
        try:
            async with httpx.AsyncClient() as client:
                url = f"https://www.indeed.co.in/jobs"
                params = {
                    'q': search_query,
                    'l': location
                }
                
                response = await client.get(url, params=params, timeout=30)
                
                if response.status_code == 200:
                    soup = BeautifulSoup(response.text, 'html.parser')
                    
                    job_cards = soup.find_all('div', class_='job_seen_beacon')
                    
                    for card in job_cards[:20]:
                        try:
                            title_elem = card.find('h2', class_='jobTitle')
                            company_elem = card.find('span', class_='companyName')
                            location_elem = card.find('div', class_='companyLocation')
                            
                            if title_elem and company_elem:
                                link = title_elem.find('a')
                                job = {
                                    'source': 'indeed',
                                    'title': title_elem.get_text(strip=True),
                                    'company': company_elem.get_text(strip=True),
                                    'location': location_elem.get_text(strip=True) if location_elem else location,
                                    'url': f"https://www.indeed.co.in{link['href']}" if link else None,
                                    'scraped_at': datetime.now().isoformat()
                                }
                                jobs.append(job)
                        except:
                            continue
                            
        except Exception as e:
            logger.error(f"Indeed scraping error: {e}")
        
        return jobs
    
    async def match_jobs_with_resume(
        self,
        jobs: List[Dict[str, Any]],
        parsed_resume: Dict[str, Any]
    ) -> List[Dict[str, Any]]:
        """Calculate match scores between jobs and resume"""
        
        resume_skills = set()
        for category, skills in parsed_resume.get('skills', {}).items():
            resume_skills.update(s.lower() for s in skills)
        
        resume_text = json.dumps(parsed_resume).lower()
        
        matched_jobs = []
        
        for job in jobs:
            job_text = f"{job.get('title', '')} {job.get('description', '')}".lower()
            
            # Calculate skill match
            matching_skills = []
            for skill in resume_skills:
                if skill in job_text:
                    matching_skills.append(skill)
            
            # Calculate match score
            match_score = 0
            if resume_skills:
                match_score = (len(matching_skills) / len(resume_skills)) * 100
            
            # Boost score for title match
            if parsed_resume.get('experience'):
                for exp in parsed_resume['experience']:
                    if exp.get('title', '').lower() in job.get('title', '').lower():
                        match_score = min(match_score + 20, 100)
                        break
            
            job_with_match = {
                **job,
                'match_score': round(match_score, 1),
                'matching_skills': matching_skills,
                'missing_skills': list(resume_skills - set(matching_skills))[:5]
            }
            matched_jobs.append(job_with_match)
        
        # Sort by match score
        matched_jobs.sort(key=lambda x: x['match_score'], reverse=True)
        
        return matched_jobs


class JobScraperAPI:
    """Use official job board APIs when available"""
    
    def __init__(self):
        self.naukri_api_key = settings.NAUKRI_API_KEY
    
    async def search_naukri_api(
        self,
        skills: List[str],
        location: str,
        experience: int
    ) -> List[Dict]:
        """Use Naukri Partner API if available"""
        
        if not self.naukri_api_key:
            logger.info("Naukri API key not configured, using scraper")
            return []
        
        try:
            async with httpx.AsyncClient() as client:
                response = await client.get(
                    "https://api.naukri.com/v2/jobs/search",
                    headers={"X-Api-Key": self.naukri_api_key},
                    params={
                        "skills": ",".join(skills),
                        "location": location,
                        "experience": experience
                    }
                )
                
                if response.status_code == 200:
                    return response.json().get('jobs', [])
                    
        except Exception as e:
            logger.error(f"Naukri API error: {e}")
        
        return []