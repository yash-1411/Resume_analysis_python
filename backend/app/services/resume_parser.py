# backend/app/services/resume_parser.py
import re
from typing import Dict, Any, Optional, List
from pathlib import Path
import PyPDF2
import pdfplumber
from docx import Document
import spacy
from langdetect import detect
import logging

from app.services.kannada_processor import KannadaProcessor

logger = logging.getLogger(__name__)

class ResumeParser:
    def __init__(self):
        # Load English NLP model
        try:
            self.nlp_en = spacy.load("en_core_web_lg")
        except OSError:
            import subprocess
            subprocess.run(["python", "-m", "spacy", "download", "en_core_web_lg"])
            self.nlp_en = spacy.load("en_core_web_lg")
        
        self.kannada_processor = KannadaProcessor()
        
        # Patterns for extraction
        self.email_pattern = r'[\w\.-]+@[\w\.-]+\.\w+'
        self.phone_pattern = r'[\+]?[(]?[0-9]{1,3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}'
        self.linkedin_pattern = r'linkedin\.com/in/[\w-]+'
        self.github_pattern = r'github\.com/[\w-]+'
        
        # Skill keywords database
        self.skill_keywords = self._load_skill_keywords()
        
        # Section headers (English and Kannada)
        self.section_headers = {
            'english': {
                'experience': ['experience', 'work history', 'employment', 'work experience', 'professional experience'],
                'education': ['education', 'academic', 'qualification', 'academics'],
                'skills': ['skills', 'technical skills', 'competencies', 'expertise', 'technologies'],
                'projects': ['projects', 'personal projects', 'academic projects'],
                'certifications': ['certifications', 'certificates', 'credentials'],
                'summary': ['summary', 'objective', 'profile', 'about me', 'professional summary']
            },
            'kannada': {
                'experience': ['ಅನುಭವ', 'ಕೆಲಸದ ಅನುಭವ', 'ವ��ತ್ತಿಪರ ಅನುಭವ'],
                'education': ['ಶಿಕ್ಷಣ', 'ವಿದ್ಯಾಭ್ಯಾಸ', 'ಅರ್ಹತೆ'],
                'skills': ['ಕೌಶಲ್ಯಗಳು', 'ತಾಂತ್ರಿಕ ಕೌಶಲ್ಯಗಳು'],
                'projects': ['ಯೋಜನೆಗಳು', 'ಪ್ರಾಜೆಕ್ಟ್'],
                'certifications': ['ಪ್ರಮಾಣಪತ್ರಗಳು'],
                'summary': ['ಸಾರಾಂಶ', 'ವಿವರಣೆ', 'ಪರಿಚಯ']
            }
        }
    
    def _load_skill_keywords(self) -> Dict[str, List[str]]:
        """Load categorized skill keywords"""
        return {
            'programming_languages': [
                'python', 'java', 'javascript', 'typescript', 'c++', 'c#', 'ruby', 
                'go', 'rust', 'kotlin', 'swift', 'php', 'scala', 'r', 'matlab'
            ],
            'web_technologies': [
                'html', 'css', 'react', 'angular', 'vue', 'node.js', 'express',
                'django', 'flask', 'fastapi', 'spring boot', 'asp.net', 'nextjs'
            ],
            'databases': [
                'mysql', 'postgresql', 'mongodb', 'redis', 'elasticsearch',
                'oracle', 'sql server', 'sqlite', 'cassandra', 'dynamodb'
            ],
            'cloud_platforms': [
                'aws', 'azure', 'gcp', 'google cloud', 'heroku', 'digitalocean',
                'kubernetes', 'docker', 'terraform', 'jenkins', 'ci/cd'
            ],
            'data_science': [
                'machine learning', 'deep learning', 'tensorflow', 'pytorch',
                'pandas', 'numpy', 'scikit-learn', 'nlp', 'computer vision'
            ],
            'soft_skills': [
                'leadership', 'communication', 'teamwork', 'problem solving',
                'project management', 'agile', 'scrum', 'time management'
            ]
        }
    
    async def parse_resume(self, file_path: str) -> Dict[str, Any]:
        """Main method to parse resume"""
        try:
            # Extract text from file
            raw_text = await self._extract_text(file_path)
            
            if not raw_text or len(raw_text.strip()) < 50:
                raise ValueError("Could not extract sufficient text from resume")
            
            # Detect language
            language = self._detect_language(raw_text)
            
            # Process based on language
            if language == 'kannada':
                processed_text, translated_text = await self.kannada_processor.process(raw_text)
                analysis_text = translated_text  # Use translated text for analysis
            else:
                processed_text = raw_text
                translated_text = None
                analysis_text = raw_text
            
            # Extract structured information
            parsed_data = await self._extract_information(analysis_text, language)
            
            return {
                'raw_text': raw_text,
                'processed_text': processed_text,
                'translated_text': translated_text,
                'language': language,
                'parsed_data': parsed_data
            }
            
        except Exception as e:
            logger.error(f"Error parsing resume: {str(e)}")
            raise
    
    async def _extract_text(self, file_path: str) -> str:
        """Extract text from PDF or DOCX files"""
        path = Path(file_path)
        extension = path.suffix.lower()
        
        if extension == '.pdf':
            return await self._extract_from_pdf(file_path)
        elif extension in ['.docx', '.doc']:
            return await self._extract_from_docx(file_path)
        else:
            raise ValueError(f"Unsupported file format: {extension}")
    
    async def _extract_from_pdf(self, file_path: str) -> str:
        """Extract text from PDF using multiple methods"""
        text_parts = []
        
        # Try pdfplumber first (better for complex layouts)
        try:
            with pdfplumber.open(file_path) as pdf:
                for page in pdf.pages:
                    page_text = page.extract_text()
                    if page_text:
                        text_parts.append(page_text)
        except Exception as e:
            logger.warning(f"pdfplumber failed: {e}")
        
        # Fallback to PyPDF2
        if not text_parts:
            try:
                with open(file_path, 'rb') as file:
                    reader = PyPDF2.PdfReader(file)
                    for page in reader.pages:
                        page_text = page.extract_text()
                        if page_text:
                            text_parts.append(page_text)
            except Exception as e:
                logger.error(f"PyPDF2 also failed: {e}")
        
        return '\n'.join(text_parts)
    
    async def _extract_from_docx(self, file_path: str) -> str:
        """Extract text from DOCX file"""
        doc = Document(file_path)
        text_parts = []
        
        for paragraph in doc.paragraphs:
            if paragraph.text.strip():
                text_parts.append(paragraph.text)
        
        # Also extract from tables
        for table in doc.tables:
            for row in table.rows:
                row_text = ' | '.join(cell.text.strip() for cell in row.cells if cell.text.strip())
                if row_text:
                    text_parts.append(row_text)
        
        return '\n'.join(text_parts)
    
    def _detect_language(self, text: str) -> str:
        """Detect if the resume is in English or Kannada"""
        try:
            # Check for Kannada Unicode characters
            kannada_chars = len(re.findall(r'[\u0C80-\u0CFF]', text))
            total_chars = len(re.findall(r'\w', text))
            
            if total_chars > 0 and (kannada_chars / total_chars) > 0.3:
                return 'kannada'
            
            # Use langdetect for additional verification
            detected = detect(text[:1000])  # Check first 1000 chars
            
            if detected == 'kn':
                return 'kannada'
            elif detected in ['en', 'hi']:  # English or Hindi (might be mixed)
                return 'english' if kannada_chars < 10 else 'mixed'
            
            return 'english'
        except:
            return 'english'
    
    async def _extract_information(self, text: str, language: str) -> Dict[str, Any]:
        """Extract structured information from resume text"""
        
        # Process with spaCy
        doc = self.nlp_en(text)
        
        # Extract basic info
        contact_info = self._extract_contact_info(text)
        name = self._extract_name(doc, text)
        
        # Extract sections
        sections = self._identify_sections(text, language)
        
        # Extract specific information
        skills = self._extract_skills(text)
        experience = self._extract_experience(text, sections.get('experience', ''))
        education = self._extract_education(text, sections.get('education', ''))
        
        # Calculate experience years
        total_experience = self._calculate_total_experience(experience)
        
        return {
            'name': name,
            'contact': contact_info,
            'summary': sections.get('summary', ''),
            'skills': skills,
            'experience': experience,
            'education': education,
            'certifications': self._extract_certifications(sections.get('certifications', '')),
            'projects': self._extract_projects(sections.get('projects', '')),
            'total_experience_years': total_experience,
            'detected_language': language
        }
    
    def _extract_contact_info(self, text: str) -> Dict[str, Optional[str]]:
        """Extract contact information"""
        email_match = re.search(self.email_pattern, text)
        phone_match = re.search(self.phone_pattern, text)
        linkedin_match = re.search(self.linkedin_pattern, text)
        github_match = re.search(self.github_pattern, text)
        
        return {
            'email': email_match.group() if email_match else None,
            'phone': phone_match.group() if phone_match else None,
            'linkedin': f"https://{linkedin_match.group()}" if linkedin_match else None,
            'github': f"https://{github_match.group()}" if github_match else None
        }
    
    def _extract_name(self, doc, text: str) -> Optional[str]:
        """Extract candidate name"""
        # Try to get from first few lines (usually name is at top)
        lines = text.strip().split('\n')[:5]
        
        for line in lines:
            line = line.strip()
            # Skip if line contains common header words
            if any(word in line.lower() for word in ['resume', 'cv', 'curriculum']):
                continue
            # Skip if line is too long (probably not a name)
            if len(line) > 50:
                continue
            # Skip if line contains email or phone
            if '@' in line or re.search(r'\d{5,}', line):
                continue
            
            # Check if line looks like a name
            if line and len(line.split()) <= 4:
                # Use NER to validate
                line_doc = self.nlp_en(line)
                for ent in line_doc.ents:
                    if ent.label_ == 'PERSON':
                        return ent.text
                
                # If no PERSON entity but line looks valid
                if line[0].isupper() and not any(char.isdigit() for char in line):
                    return line
        
        return None
    
    def _identify_sections(self, text: str, language: str) -> Dict[str, str]:
        """Identify and extract resume sections"""
        sections = {}
        headers = self.section_headers.get(language, self.section_headers['english'])
        
        lines = text.split('\n')
        current_section = None
        current_content = []
        
        for line in lines:
            line_lower = line.lower().strip()
            
            # Check if line is a section header
            section_found = None
            for section_name, keywords in headers.items():
                if any(keyword in line_lower for keyword in keywords):
                    section_found = section_name
                    break
            
            if section_found:
                # Save previous section
                if current_section:
                    sections[current_section] = '\n'.join(current_content)
                current_section = section_found
                current_content = []
            elif current_section:
                current_content.append(line)
        
        # Save last section
        if current_section:
            sections[current_section] = '\n'.join(current_content)
        
        return sections
    
    def _extract_skills(self, text: str) -> Dict[str, List[str]]:
        """Extract and categorize skills"""
        text_lower = text.lower()
        found_skills = {category: [] for category in self.skill_keywords}
        
        for category, skills in self.skill_keywords.items():
            for skill in skills:
                # Use word boundary matching
                pattern = r'\b' + re.escape(skill) + r'\b'
                if re.search(pattern, text_lower):
                    found_skills[category].append(skill)
        
        # Remove empty categories
        return {k: v for k, v in found_skills.items() if v}
    
    def _extract_experience(self, text: str, experience_section: str) -> List[Dict]:
        """Extract work experience"""
        experiences = []
        
        # Patterns for dates
        date_pattern = r'((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s*\d{4}|\d{1,2}/\d{4}|\d{4})'
        
        # Split by common separators
        exp_blocks = re.split(r'\n\s*\n|\n(?=[A-Z])', experience_section)
        
        for block in exp_blocks:
            if len(block.strip()) < 20:
                continue
            
            # Try to extract job title, company, dates
            lines = block.strip().split('\n')
            
            if lines:
                exp_entry = {
                    'title': None,
                    'company': None,
                    'start_date': None,
                    'end_date': None,
                    'description': [],
                    'raw': block.strip()
                }
                
                # Find dates
                dates = re.findall(date_pattern, block)
                if len(dates) >= 2:
                    exp_entry['start_date'] = dates[0]
                    exp_entry['end_date'] = dates[1]
                elif len(dates) == 1:
                    exp_entry['start_date'] = dates[0]
                
                # First line often contains title
                if lines:
                    exp_entry['title'] = lines[0].strip()
                
                # Second line often contains company
                if len(lines) > 1:
                    exp_entry['company'] = lines[1].strip()
                
                # Rest is description
                if len(lines) > 2:
                    exp_entry['description'] = [l.strip() for l in lines[2:] if l.strip()]
                
                experiences.append(exp_entry)
        
        return experiences
    
    def _extract_education(self, text: str, education_section: str) -> List[Dict]:
        """Extract education information"""
        education = []
        
        # Common degree patterns
        degree_patterns = [
            r'(B\.?E\.?|B\.?Tech|Bachelor)',
            r'(M\.?E\.?|M\.?Tech|Master)',
            r'(Ph\.?D|Doctorate)',
            r'(MBA|M\.?B\.?A)',
            r'(B\.?Sc|B\.?Com|B\.?A)',
            r'(M\.?Sc|M\.?Com|M\.?A)',
            r'(Diploma|Certificate)'
        ]
        
        # Try to find education entries
        edu_blocks = re.split(r'\n\s*\n', education_section)
        
        for block in edu_blocks:
            if len(block.strip()) < 10:
                continue
            
            edu_entry = {
                'degree': None,
                'institution': None,
                'year': None,
                'gpa': None,
                'raw': block.strip()
            }
            
            # Find degree
            for pattern in degree_patterns:
                match = re.search(pattern, block, re.IGNORECASE)
                if match:
                    edu_entry['degree'] = match.group()
                    break
            
            # Find year
            year_match = re.search(r'(19|20)\d{2}', block)
            if year_match:
                edu_entry['year'] = year_match.group()
            
            # Find GPA/Percentage
            gpa_match = re.search(r'(\d+\.?\d*)\s*(?:GPA|CGPA|%|percent)', block, re.IGNORECASE)
            if gpa_match:
                edu_entry['gpa'] = gpa_match.group(1)
            
            education.append(edu_entry)
        
        return education
    
    def _extract_certifications(self, cert_section: str) -> List[str]:
        """Extract certifications"""
        if not cert_section:
            return []
        
        certs = []
        lines = cert_section.split('\n')
        
        for line in lines:
            line = line.strip()
            if len(line) > 5 and not line[0].isdigit():
                certs.append(line)
        
        return certs
    
    def _extract_projects(self, projects_section: str) -> List[Dict]:
        """Extract projects"""
        if not projects_section:
            return []
        
        projects = []
        blocks = re.split(r'\n\s*\n', projects_section)
        
        for block in blocks:
            if len(block.strip()) < 20:
                continue
            
            lines = block.strip().split('\n')
            project = {
                'name': lines[0].strip() if lines else '',
                'description': ' '.join(lines[1:]).strip() if len(lines) > 1 else ''
            }
            projects.append(project)
        
        return projects
    
    def _calculate_total_experience(self, experiences: List[Dict]) -> float:
        """Calculate total years of experience"""
        # This is a simplified calculation
        # In production, you'd want more sophisticated date parsing
        total_months = 0
        
        for exp in experiences:
            if exp.get('start_date') and exp.get('end_date'):
                # Try to parse years
                start_year = re.search(r'(19|20)\d{2}', str(exp['start_date']))
                end_year = re.search(r'(19|20)\d{2}', str(exp['end_date']))
                
                if start_year and end_year:
                    years = int(end_year.group()) - int(start_year.group())
                    total_months += max(0, years * 12)
        
        return round(total_months / 12, 1)