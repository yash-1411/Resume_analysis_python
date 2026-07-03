# backend/app/services/cover_letter_generator.py
from typing import Dict, Any, Optional
import openai
import google.generativeai as genai
from jinja2 import Environment, FileSystemLoader
from pathlib import Path
import logging
from weasyprint import HTML

from app.config import settings

logger = logging.getLogger(__name__)


class CoverLetterGenerator:
    def __init__(self):
        # Initialize AI
        if settings.OPENAI_API_KEY:
            openai.api_key = settings.OPENAI_API_KEY
        
        if settings.GEMINI_API_KEY:
            genai.configure(api_key=settings.GEMINI_API_KEY)
            self.gemini_model = genai.GenerativeModel('gemini-pro')
        
        # Setup templates
        template_dir = Path(__file__).parent.parent / 'templates' / 'cover_letter'
        template_dir.mkdir(parents=True, exist_ok=True)
        self.env = Environment(loader=FileSystemLoader(str(template_dir)))
        self._create_default_template(template_dir)
    
    def _create_default_template(self, template_dir: Path):
        """Create default cover letter template"""
        
        template = '''
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Cover Letter</title>
    <style>
        body {
            font-family: 'Georgia', serif;
            font-size: 11pt;
            line-height: 1.6;
            color: #333;
            max-width: 700px;
            margin: 0 auto;
            padding: 40px;
        }
        
        .header {
            margin-bottom: 30px;
        }
        
        .sender-info {
            margin-bottom: 20px;
        }
        
        .sender-info p {
            margin: 2px 0;
        }
        
        .date {
            margin-bottom: 20px;
        }
        
        .recipient-info {
            margin-bottom: 20px;
        }
        
        .recipient-info p {
            margin: 2px 0;
        }
        
        .salutation {
            margin-bottom: 15px;
        }
        
        .body p {
            margin-bottom: 15px;
            text-align: justify;
        }
        
        .closing {
            margin-top: 30px;
        }
        
        .signature {
            margin-top: 40px;
        }
        
        .name {
            font-weight: bold;
        }
    </style>
</head>
<body>
    <div class="header">
        <div class="sender-info">
            <p class="name">{{ sender_name }}</p>
            {% if sender_email %}<p>{{ sender_email }}</p>{% endif %}
            {% if sender_phone %}<p>{{ sender_phone }}</p>{% endif %}
            {% if sender_location %}<p>{{ sender_location }}</p>{% endif %}
            {% if sender_linkedin %}<p>{{ sender_linkedin }}</p>{% endif %}
        </div>
        
        <div class="date">
            <p>{{ date }}</p>
        </div>
        
        <div class="recipient-info">
            {% if hiring_manager %}<p>{{ hiring_manager }}</p>{% endif %}
            {% if company_name %}<p>{{ company_name }}</p>{% endif %}
            {% if company_address %}<p>{{ company_address }}</p>{% endif %}
        </div>
    </div>
    
    <div class="salutation">
        <p>{{ salutation }}</p>
    </div>
    
    <div class="body">
        {{ body_content | safe }}
    </div>
    
    <div class="closing">
        <p>{{ closing }}</p>
    </div>
    
    <div class="signature">
        <p class="name">{{ sender_name }}</p>
    </div>
</body>
</html>
'''
        
        template_path = template_dir / 'default.html'
        if not template_path.exists():
            template_path.write_text(template)
    
    async def generate(
        self,
        resume_data: Dict[str, Any],
        job_details: Dict[str, Any],
        tone: str = 'professional',
        custom_points: Optional[list] = None
    ) -> Dict[str, Any]:
        """Generate a cover letter based on resume and job details"""
        
        # Generate cover letter content using AI
        content = await self._generate_content(
            resume_data, 
            job_details, 
            tone, 
            custom_points
        )
        
        # Prepare template data
        from datetime import datetime
        template_data = {
            'sender_name': resume_data.get('name', ''),
            'sender_email': resume_data.get('contact', {}).get('email', ''),
            'sender_phone': resume_data.get('contact', {}).get('phone', ''),
            'sender_location': resume_data.get('location', ''),
            'sender_linkedin': resume_data.get('contact', {}).get('linkedin', ''),
            'date': datetime.now().strftime('%B %d, %Y'),
            'hiring_manager': job_details.get('hiring_manager', 'Hiring Manager'),
            'company_name': job_details.get('company', ''),
            'company_address': job_details.get('company_address', ''),
            'salutation': f"Dear {job_details.get('hiring_manager', 'Hiring Manager')},",
            'body_content': content['body_html'],
            'closing': 'Sincerely,'
        }
        
        return {
            'content': content,
            'template_data': template_data
        }
    
    async def _generate_content(
        self,
        resume_data: Dict[str, Any],
        job_details: Dict[str, Any],
        tone: str,
        custom_points: Optional[list]
    ) -> Dict[str, str]:
        """Generate cover letter content using AI"""
        
        prompt = f"""
        Write a compelling cover letter for a job application.
        
        CANDIDATE INFORMATION:
        - Name: {resume_data.get('name', 'Candidate')}
        - Current/Recent Title: {resume_data.get('experience', [{}])[0].get('title', 'Professional') if resume_data.get('experience') else 'Professional'}
        - Years of Experience: {resume_data.get('total_experience_years', 0)}
        - Key Skills: {', '.join(self._flatten_skills(resume_data.get('skills', {}))[:10])}
        - Education: {resume_data.get('education', [{}])[0].get('degree', '') if resume_data.get('education') else ''}
        - Notable Achievements: {self._get_achievements(resume_data)}
        
        JOB DETAILS:
        - Position: {job_details.get('title', 'the position')}
        - Company: {job_details.get('company', 'your company')}
        - Job Description: {job_details.get('description', '')[:1000]}
        - Required Skills: {job_details.get('required_skills', [])}
        
        TONE: {tone} (options: professional, enthusiastic, formal, conversational)
        
        {'MUST INCLUDE THESE POINTS: ' + ', '.join(custom_points) if custom_points else ''}
        
        REQUIREMENTS:
        1. Write 3-4 paragraphs
        2. Opening paragraph: Express interest and mention how you found the position
        3. Body paragraphs: Highlight relevant experience, skills, and achievements that match the job
        4. Closing paragraph: Express enthusiasm and call to action
        5. Be specific, not generic
        6. Use active voice and power words
        7. Keep it concise (300-400 words)
        
        Return the cover letter in this JSON format:
        {{
            "opening": "First paragraph text",
            "body": ["Second paragraph", "Third paragraph"],
            "closing": "Final paragraph text",
            "key_points_highlighted": ["point1", "point2", "point3"]
        }}
        """
        
        try:
            response = await self._call_ai(prompt)
            
            # Format as HTML paragraphs
            body_html = f"<p>{response.get('opening', '')}</p>"
            for para in response.get('body', []):
                body_html += f"<p>{para}</p>"
            body_html += f"<p>{response.get('closing', '')}</p>"
            
            return {
                'opening': response.get('opening', ''),
                'body': response.get('body', []),
                'closing': response.get('closing', ''),
                'body_html': body_html,
                'key_points': response.get('key_points_highlighted', []),
                'full_text': f"{response.get('opening', '')}\n\n" + 
                            '\n\n'.join(response.get('body', [])) + 
                            f"\n\n{response.get('closing', '')}"
            }
            
        except Exception as e:
            logger.error(f"AI generation failed: {e}")
            return self._generate_fallback_content(resume_data, job_details)
    
    def _flatten_skills(self, skills: Dict) -> list:
        """Flatten skills dictionary to list"""
        all_skills = []
        for category, skill_list in skills.items():
            all_skills.extend(skill_list)
        return all_skills
    
    def _get_achievements(self, resume_data: Dict) -> str:
        """Extract key achievements from resume"""
        achievements = []
        for exp in resume_data.get('experience', [])[:2]:
            for desc in exp.get('description', [])[:2]:
                if any(char.isdigit() for char in desc):  # Has numbers = likely achievement
                    achievements.append(desc)
        return '; '.join(achievements[:3]) if achievements else 'Various professional achievements'
    
    async def _call_ai(self, prompt: str) -> Dict:
        """Call AI service"""
        import json
        
        if settings.OPENAI_API_KEY:
            try:
                response = await openai.ChatCompletion.acreate(
                    model="gpt-4",
                    messages=[
                        {
                            "role": "system", 
                            "content": "You are an expert career coach and professional writer. Generate compelling cover letters. Always respond with valid JSON."
                        },
                        {"role": "user", "content": prompt}
                    ],
                    temperature=0.7,
                    max_tokens=1500
                )
                return json.loads(response.choices[0].message.content)
            except Exception as e:
                logger.warning(f"OpenAI failed: {e}")
        
        if settings.GEMINI_API_KEY:
            try:
                response = self.gemini_model.generate_content(prompt)
                import re
                json_match = re.search(r'\{[\s\S]*\}', response.text)
                if json_match:
                    return json.loads(json_match.group())
            except Exception as e:
                logger.warning(f"Gemini failed: {e}")
        
        raise Exception("No AI service available")
    
    def _generate_fallback_content(
        self,
        resume_data: Dict,
        job_details: Dict
    ) -> Dict[str, str]:
        """Generate basic cover letter without AI"""
        
        name = resume_data.get('name', 'I')
        position = job_details.get('title', 'the position')
        company = job_details.get('company', 'your company')
        skills = self._flatten_skills(resume_data.get('skills', {}))[:5]
        experience = resume_data.get('total_experience_years', 0)
        
        opening = f"I am writing to express my strong interest in the {position} position at {company}. With my background and skills, I am confident I would be a valuable addition to your team."
        
        body = [
            f"I bring {experience} years of professional experience with expertise in {', '.join(skills[:3]) if skills else 'relevant technologies'}. My background has equipped me with the skills necessary to excel in this role.",
            f"I am particularly drawn to {company} because of its reputation for innovation and excellence. I am eager to contribute my skills and grow with your organization."
        ]
        
        closing = "I would welcome the opportunity to discuss how my experience and skills would benefit your team. Thank you for considering my application. I look forward to hearing from you."
        
        body_html = f"<p>{opening}</p>"
        for para in body:
            body_html += f"<p>{para}</p>"
        body_html += f"<p>{closing}</p>"
        
        return {
            'opening': opening,
            'body': body,
            'closing': closing,
            'body_html': body_html,
            'key_points': skills[:3],
            'full_text': f"{opening}\n\n" + '\n\n'.join(body) + f"\n\n{closing}"
        }
    
    async def generate_pdf(
        self,
        cover_letter_data: Dict[str, Any]
    ) -> bytes:
        """Generate PDF from cover letter data"""
        
        template = self.env.get_template('default.html')
        html_content = template.render(**cover_letter_data['template_data'])
        
        html = HTML(string=html_content)
        return html.write_pdf()
    
    async def generate_variations(
        self,
        resume_data: Dict[str, Any],
        job_details: Dict[str, Any],
        count: int = 3
    ) -> List[Dict[str, Any]]:
        """Generate multiple cover letter variations"""
        
        tones = ['professional', 'enthusiastic', 'conversational']
        variations = []
        
        for i, tone in enumerate(tones[:count]):
            variation = await self.generate(
                resume_data,
                job_details,
                tone=tone
            )
            variation['tone'] = tone
            variation['variation_number'] = i + 1
            variations.append(variation)
        
        return variations