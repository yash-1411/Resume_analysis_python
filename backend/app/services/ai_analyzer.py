# backend/app/services/ai_analyzer.py
import openai
import google.generativeai as genai
from typing import Dict, Any, List, Optional
import json
import logging
from app.config import settings

logger = logging.getLogger(__name__)

class AIAnalyzer:
    def __init__(self):
        # Initialize OpenAI
        if settings.OPENAI_API_KEY:
            openai.api_key = settings.OPENAI_API_KEY
        
        # Initialize Gemini
        if settings.GEMINI_API_KEY:
            genai.configure(api_key=settings.GEMINI_API_KEY)
            self.gemini_model = genai.GenerativeModel('gemini-pro')
        
        self.scoring_weights = {
            'format': 0.15,
            'content': 0.25,
            'keywords': 0.20,
            'experience': 0.20,
            'education': 0.10,
            'ats_compatibility': 0.10
        }
    
    async def analyze_resume(
        self,
        parsed_data: Dict[str, Any],
        target_role: Optional[str] = None,
        job_description: Optional[str] = None
    ) -> Dict[str, Any]:
        """Comprehensive resume analysis"""
        
        # Calculate scores
        scores = await self._calculate_scores(parsed_data, target_role, job_description)
        
        # Generate AI recommendations
        recommendations = await self._generate_recommendations(
            parsed_data, scores, target_role, job_description
        )
        
        # Identify strengths and weaknesses
        strengths, weaknesses = await self._identify_strengths_weaknesses(parsed_data, scores)
        
        # Identify skill gaps
        skill_gaps = await self._identify_skill_gaps(parsed_data, target_role, job_description)
        
        # ATS analysis
        ats_analysis = await self._analyze_ats_compatibility(parsed_data)
        
        return {
            'scores': scores,
            'overall_score': self._calculate_overall_score(scores),
            'recommendations': recommendations,
            'strengths': strengths,
            'weaknesses': weaknesses,
            'skill_gaps': skill_gaps,
            'ats_analysis': ats_analysis
        }
    
    async def _calculate_scores(
        self,
        parsed_data: Dict[str, Any],
        target_role: Optional[str],
        job_description: Optional[str]
    ) -> Dict[str, float]:
        """Calculate individual component scores"""
        
        scores = {}
        
        # Format Score (15%)
        scores['format'] = self._score_format(parsed_data)
        
        # Content Score (25%)
        scores['content'] = self._score_content(parsed_data)
        
        # Keywords Score (20%)
        scores['keywords'] = await self._score_keywords(
            parsed_data, target_role, job_description
        )
        
        # Experience Score (20%)
        scores['experience'] = self._score_experience(parsed_data)
        
        # Education Score (10%)
        scores['education'] = self._score_education(parsed_data)
        
        # ATS Compatibility (10%)
        scores['ats_compatibility'] = await self._score_ats(parsed_data)
        
        return scores
    
    def _score_format(self, parsed_data: Dict[str, Any]) -> float:
        """Score resume format"""
        score = 0
        max_score = 100
        
        # Check for contact information
        contact = parsed_data.get('contact', {})
        if contact.get('email'):
            score += 20
        if contact.get('phone'):
            score += 15
        if contact.get('linkedin'):
            score += 10
        
        # Check for essential sections
        if parsed_data.get('summary'):
            score += 15
        if parsed_data.get('experience'):
            score += 20
        if parsed_data.get('education'):
            score += 10
        if parsed_data.get('skills'):
            score += 10
        
        return min(score, max_score)
    
    def _score_content(self, parsed_data: Dict[str, Any]) -> float:
        """Score content quality"""
        score = 0
        
        # Check summary length and quality
        summary = parsed_data.get('summary', '')
        if 50 <= len(summary) <= 300:
            score += 20
        elif summary:
            score += 10
        
        # Check experience descriptions
        experiences = parsed_data.get('experience', [])
        if experiences:
            avg_desc_length = sum(
                len(' '.join(exp.get('description', [])))
                for exp in experiences
            ) / len(experiences)
            if avg_desc_length > 100:
                score += 30
            elif avg_desc_length > 50:
                score += 20
            else:
                score += 10
        
        # Check for quantifiable achievements (numbers)
        full_text = json.dumps(parsed_data)
        import re
        numbers = re.findall(r'\d+%|\$\d+|\d+\+', full_text)
        if len(numbers) >= 5:
            score += 25
        elif len(numbers) >= 2:
            score += 15
        elif len(numbers) >= 1:
            score += 10
        
        # Check for action verbs
        action_verbs = ['led', 'developed', 'implemented', 'created', 'managed', 
                       'designed', 'improved', 'increased', 'reduced', 'achieved']
        text_lower = full_text.lower()
        verb_count = sum(1 for verb in action_verbs if verb in text_lower)
        if verb_count >= 5:
            score += 25
        elif verb_count >= 3:
            score += 15
        elif verb_count >= 1:
            score += 10
        
        return min(score, 100)
    
    async def _score_keywords(
        self,
        parsed_data: Dict[str, Any],
        target_role: Optional[str],
        job_description: Optional[str]
    ) -> float:
        """Score keyword optimization"""
        if not job_description and not target_role:
            # Generic scoring based on skills
            skills = parsed_data.get('skills', {})
            total_skills = sum(len(v) for v in skills.values())
            return min(total_skills * 5, 100)
        
        # Use AI to analyze keyword match
        if job_description:
            prompt = f"""
            Analyze how well the resume skills match the job requirements.
            
            Resume Skills: {json.dumps(parsed_data.get('skills', {}))}
            Resume Experience: {json.dumps([e.get('description', []) for e in parsed_data.get('experience', [])])}
            
            Job Description: {job_description[:2000]}
            
            Return a JSON object with:
            - match_score (0-100)
            - matched_keywords (list)
            - missing_keywords (list)
            """
            
            try:
                analysis = await self._call_ai(prompt)
                if 'match_score' in analysis:
                    return analysis['match_score']
            except:
                pass
        
        return 50  # Default score
    
    def _score_experience(self, parsed_data: Dict[str, Any]) -> float:
        """Score experience section"""
        experiences = parsed_data.get('experience', [])
        total_years = parsed_data.get('total_experience_years', 0)
        
        score = 0
        
        # Experience presence
        if experiences:
            score += 30
        
        # Number of relevant positions
        if len(experiences) >= 3:
            score += 20
        elif len(experiences) >= 2:
            score += 15
        elif len(experiences) >= 1:
            score += 10
        
        # Experience years
        if total_years >= 5:
            score += 30
        elif total_years >= 3:
            score += 25
        elif total_years >= 1:
            score += 15
        elif total_years > 0:
            score += 10
        
        # Check for descriptions
        has_descriptions = sum(1 for exp in experiences if exp.get('description'))
        if has_descriptions == len(experiences) and experiences:
            score += 20
        elif has_descriptions > 0:
            score += 10
        
        return min(score, 100)
    
    def _score_education(self, parsed_data: Dict[str, Any]) -> float:
        """Score education section"""
        education = parsed_data.get('education', [])
        
        score = 0
        
        if education:
            score += 40
            
            for edu in education:
                if edu.get('degree'):
                    score += 20
                if edu.get('institution'):
                    score += 15
                if edu.get('year'):
                    score += 10
                if edu.get('gpa'):
                    score += 15
        
        return min(score, 100)
    
    async def _score_ats(self, parsed_data: Dict[str, Any]) -> float:
        """Score ATS compatibility"""
        score = 70  # Start with base score
        
        # Check for standard sections
        if parsed_data.get('experience'):
            score += 10
        if parsed_data.get('education'):
            score += 5
        if parsed_data.get('skills'):
            score += 10
        
        # Penalty for complex formatting (we can't detect this from parsed data)
        # In real implementation, check original file format
        
        # Check for clean text (no special characters)
        full_text = json.dumps(parsed_data)
        special_chars = len([c for c in full_text if ord(c) > 127 and not ('\u0C80' <= c <= '\u0CFF')])
        if special_chars > 50:
            score -= 10
        
        return min(max(score, 0), 100)
    
    def _calculate_overall_score(self, scores: Dict[str, float]) -> float:
        """Calculate weighted overall score"""
        overall = sum(
            scores.get(key, 0) * weight
            for key, weight in self.scoring_weights.items()
        )
        return round(overall, 1)
    
    async def _generate_recommendations(
        self,
        parsed_data: Dict[str, Any],
        scores: Dict[str, float],
        target_role: Optional[str],
        job_description: Optional[str]
    ) -> List[Dict[str, Any]]:
        """Generate AI-powered recommendations"""
        
        prompt = f"""
        Analyze this resume and provide specific, actionable recommendations.
        
        Resume Data:
        - Name: {parsed_data.get('name', 'Unknown')}
        - Skills: {json.dumps(parsed_data.get('skills', {}))}
        - Experience: {len(parsed_data.get('experience', []))} positions, {parsed_data.get('total_experience_years', 0)} years
        - Education: {len(parsed_data.get('education', []))} entries
        - Has Summary: {bool(parsed_data.get('summary'))}
        
        Current Scores:
        {json.dumps(scores)}
        
        {"Target Role: " + target_role if target_role else ""}
        {"Job Description: " + job_description[:1000] if job_description else ""}
        
        Provide 5-8 specific recommendations in JSON format:
        [
            {{
                "category": "content|format|skills|experience|keywords",
                "priority": "high|medium|low",
                "issue": "Brief description of the issue",
                "recommendation": "Specific actionable advice",
                "impact": "Expected improvement if implemented"
            }}
        ]
        """
        
        try:
            result = await self._call_ai(prompt)
            if isinstance(result, list):
                return result
        except Exception as e:
            logger.error(f"AI recommendation error: {e}")
        
        # Fallback recommendations based on scores
        return self._generate_fallback_recommendations(scores, parsed_data)
    
    def _generate_fallback_recommendations(
        self,
        scores: Dict[str, float],
        parsed_data: Dict[str, Any]
    ) -> List[Dict[str, Any]]:
        """Generate rule-based recommendations as fallback"""
        recommendations = []
        
        if scores.get('format', 0) < 70:
            recommendations.append({
                'category': 'format',
                'priority': 'high',
                'issue': 'Missing contact information or sections',
                'recommendation': 'Ensure your resume has email, phone, and LinkedIn profile visible at the top',
                'impact': 'Improves recruiter contact rate by 50%'
            })
        
        if scores.get('content', 0) < 60:
            recommendations.append({
                'category': 'content',
                'priority': 'high',
                'issue': 'Weak content with few achievements',
                'recommendation': 'Add quantifiable achievements using numbers (e.g., "Increased sales by 30%")',
                'impact': 'Makes resume 40% more compelling to recruiters'
            })
        
        if not parsed_data.get('summary'):
            recommendations.append({
                'category': 'content',
                'priority': 'medium',
                'issue': 'No professional summary',
                'recommendation': 'Add a 2-3 sentence professional summary highlighting your key strengths',
                'impact': 'Helps recruiters quickly understand your value proposition'
            })
        
        skills = parsed_data.get('skills', {})
        if sum(len(v) for v in skills.values()) < 5:
            recommendations.append({
                'category': 'skills',
                'priority': 'high',
                'issue': 'Limited skills listed',
                'recommendation': 'Add more relevant technical and soft skills',
                'impact': 'Increases keyword matching with job descriptions'
            })
        
        return recommendations
    
    async def _identify_strengths_weaknesses(
        self,
        parsed_data: Dict[str, Any],
        scores: Dict[str, float]
    ) -> tuple:
        """Identify resume strengths and weaknesses"""
        strengths = []
        weaknesses = []
        
        # Analyze based on scores
        for key, score in scores.items():
            if score >= 80:
                strengths.append({
                    'area': key.replace('_', ' ').title(),
                    'score': score,
                    'description': f'Strong {key.replace("_", " ")} section'
                })
            elif score < 50:
                weaknesses.append({
                    'area': key.replace('_', ' ').title(),
                    'score': score,
                    'description': f'{key.replace("_", " ").title()} needs significant improvement'
                })
        
        # Specific checks
        if parsed_data.get('total_experience_years', 0) >= 3:
            strengths.append({
                'area': 'Experience Level',
                'description': f'{parsed_data["total_experience_years"]} years of experience'
            })
        
        skills = parsed_data.get('skills', {})
        if skills.get('programming_languages') and len(skills['programming_languages']) >= 3:
            strengths.append({
                'area': 'Technical Skills',
                'description': 'Strong programming language proficiency'
            })
        
        if not parsed_data.get('contact', {}).get('linkedin'):
            weaknesses.append({
                'area': 'Online Presence',
                'description': 'No LinkedIn profile linked'
            })
        
        return strengths, weaknesses
    
    async def _identify_skill_gaps(
        self,
        parsed_data: Dict[str, Any],
        target_role: Optional[str],
        job_description: Optional[str]
    ) -> List[Dict[str, Any]]:
        """Identify missing skills for target role"""
        
        if not target_role and not job_description:
            return []
        
        prompt = f"""
        Identify skill gaps based on the resume and target role.
        
        Current Skills: {json.dumps(parsed_data.get('skills', {}))}
        Experience: {json.dumps([e.get('title', '') for e in parsed_data.get('experience', [])])}
        
        {"Target Role: " + target_role if target_role else ""}
        {"Job Requirements: " + job_description[:1500] if job_description else ""}
        
        Return a JSON list of skill gaps:
        [
            {{
                "skill": "skill name",
                "importance": "essential|recommended|nice-to-have",
                "category": "technical|soft|domain",
                "learning_resource": "suggestion for learning"
            }}
        ]
        """
        
        try:
            return await self._call_ai(prompt)
        except:
            return []
    
    async def _analyze_ats_compatibility(
        self,
        parsed_data: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Detailed ATS compatibility analysis"""
        
        issues = []
        passed = []
        
        # Check for parseable contact info
        contact = parsed_data.get('contact', {})
        if contact.get('email'):
            passed.append('Email is properly formatted and extractable')
        else:
            issues.append({
                'issue': 'Email not detected',
                'fix': 'Ensure email is in standard format (name@domain.com)'
            })
        
        if contact.get('phone'):
            passed.append('Phone number is extractable')
        else:
            issues.append({
                'issue': 'Phone number not detected',
                'fix': 'Use standard phone format without special characters'
            })
        
        # Check sections
        if parsed_data.get('experience'):
            passed.append('Experience section is parseable')
        else:
            issues.append({
                'issue': 'Experience section not properly parsed',
                'fix': 'Use clear section headers like "Work Experience" or "Professional Experience"'
            })
        
        if parsed_data.get('education'):
            passed.append('Education section is parseable')
        else:
            issues.append({
                'issue': 'Education section not properly parsed',
                'fix': 'Use clear "Education" header and standard degree abbreviations'
            })
        
        # Check skills
        skills = parsed_data.get('skills', {})
        total_skills = sum(len(v) for v in skills.values())
        if total_skills >= 5:
            passed.append(f'{total_skills} skills detected and categorized')
        else:
            issues.append({
                'issue': 'Few skills detected',
                'fix': 'List skills clearly, preferably in a dedicated Skills section'
            })
        
        return {
            'compatible': len(issues) < 3,
            'score': max(0, 100 - len(issues) * 15),
            'issues': issues,
            'passed_checks': passed
        }
    
    async def _call_ai(self, prompt: str) -> Any:
        """Call AI service (OpenAI or Gemini)"""
        
        # Try OpenAI first
        if settings.OPENAI_API_KEY:
            try:
                response = await openai.ChatCompletion.acreate(
                    model="gpt-4",
                    messages=[
                        {"role": "system", "content": "You are an expert resume analyst. Always respond with valid JSON."},
                        {"role": "user", "content": prompt}
                    ],
                    temperature=0.3,
                    max_tokens=2000
                )
                content = response.choices[0].message.content
                return json.loads(content)
            except Exception as e:
                logger.warning(f"OpenAI failed: {e}")
        
        # Fallback to Gemini
        if settings.GEMINI_API_KEY:
            try:
                response = self.gemini_model.generate_content(prompt)
                # Extract JSON from response
                text = response.text
                # Find JSON in response
                import re
                json_match = re.search(r'\[[\s\S]*\]|\{[\s\S]*\}', text)
                if json_match:
                    return json.loads(json_match.group())
            except Exception as e:
                logger.warning(f"Gemini failed: {e}")
        
        raise Exception("No AI service available")