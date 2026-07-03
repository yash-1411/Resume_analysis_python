# backend/app/services/resume_builder.py (continued)

from typing import Dict, Any, List, Optional
from jinja2 import Environment, FileSystemLoader
from pathlib import Path
import json
import logging
from weasyprint import HTML, CSS
from weasyprint.text.fonts import FontConfiguration
import io
import base64

logger = logging.getLogger(__name__)


class ResumeBuilder:
    def __init__(self):
        template_dir = Path(__file__).parent.parent / 'templates' / 'resume'
        template_dir.mkdir(parents=True, exist_ok=True)
        self.env = Environment(loader=FileSystemLoader(str(template_dir)))
        
        # Create default templates if they don't exist
        self._create_default_templates(template_dir)
        
        self.templates = {
            'modern': 'modern.html',
            'professional': 'professional.html',
            'creative': 'creative.html',
            'minimal': 'minimal.html',
            'ats_friendly': 'ats_friendly.html'
        }
    
    def _create_default_templates(self, template_dir: Path):
        """Create default resume templates"""
        
        # Modern Template
        modern_template = '''
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ name }} - Resume</title>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
        
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Inter', sans-serif;
            font-size: 11pt;
            line-height: 1.5;
            color: #333;
            background: #fff;
        }
        
        .resume {
            max-width: 800px;
            margin: 0 auto;
            padding: 40px;
        }
        
        .header {
            text-align: center;
            margin-bottom: 30px;
            padding-bottom: 20px;
            border-bottom: 2px solid #2563eb;
        }
        
        .name {
            font-size: 28pt;
            font-weight: 700;
            color: #1e40af;
            margin-bottom: 5px;
        }
        
        .title {
            font-size: 14pt;
            color: #6b7280;
            margin-bottom: 15px;
        }
        
        .contact-info {
            display: flex;
            justify-content: center;
            flex-wrap: wrap;
            gap: 15px;
            font-size: 10pt;
        }
        
        .contact-item {
            color: #4b5563;
        }
        
        .contact-item a {
            color: #2563eb;
            text-decoration: none;
        }
        
        .section {
            margin-bottom: 25px;
        }
        
        .section-title {
            font-size: 12pt;
            font-weight: 600;
            color: #1e40af;
            text-transform: uppercase;
            letter-spacing: 1px;
            margin-bottom: 12px;
            padding-bottom: 5px;
            border-bottom: 1px solid #e5e7eb;
        }
        
        .summary {
            color: #4b5563;
            text-align: justify;
        }
        
        .experience-item, .education-item, .project-item {
            margin-bottom: 15px;
        }
        
        .item-header {
            display: flex;
            justify-content: space-between;
            align-items: baseline;
            margin-bottom: 5px;
        }
        
        .item-title {
            font-weight: 600;
            color: #1f2937;
        }
        
        .item-subtitle {
            color: #6b7280;
            font-size: 10pt;
        }
        
        .item-date {
            color: #6b7280;
            font-size: 10pt;
        }
        
        .item-description {
            margin-left: 15px;
        }
        
        .item-description li {
            margin-bottom: 3px;
            color: #4b5563;
        }
        
        .skills-container {
            display: flex;
            flex-wrap: wrap;
            gap: 20px;
        }
        
        .skill-category {
            flex: 1;
            min-width: 200px;
        }
        
        .skill-category-title {
            font-weight: 600;
            font-size: 10pt;
            color: #374151;
            margin-bottom: 5px;
        }
        
        .skill-tags {
            display: flex;
            flex-wrap: wrap;
            gap: 5px;
        }
        
        .skill-tag {
            background: #eff6ff;
            color: #1e40af;
            padding: 3px 10px;
            border-radius: 15px;
            font-size: 9pt;
        }
        
        .certifications-list, .languages-list {
            display: flex;
            flex-wrap: wrap;
            gap: 10px;
        }
        
        .cert-item, .lang-item {
            background: #f3f4f6;
            padding: 5px 12px;
            border-radius: 5px;
            font-size: 10pt;
        }
        
        @media print {
            body {
                print-color-adjust: exact;
                -webkit-print-color-adjust: exact;
            }
            .resume {
                padding: 20px;
            }
        }
    </style>
</head>
<body>
    <div class="resume">
        <header class="header">
            <h1 class="name">{{ name }}</h1>
            <p class="title">{{ title }}</p>
            <div class="contact-info">
                {% if email %}<span class="contact-item">📧 {{ email }}</span>{% endif %}
                {% if phone %}<span class="contact-item">📱 {{ phone }}</span>{% endif %}
                {% if location %}<span class="contact-item">📍 {{ location }}</span>{% endif %}
                {% if linkedin %}<span class="contact-item"><a href="{{ linkedin }}">LinkedIn</a></span>{% endif %}
                {% if github %}<span class="contact-item"><a href="{{ github }}">GitHub</a></span>{% endif %}
                {% if website %}<span class="contact-item"><a href="{{ website }}">Portfolio</a></span>{% endif %}
            </div>
        </header>
        
        {% if summary %}
        <section class="section">
            <h2 class="section-title">Professional Summary</h2>
            <p class="summary">{{ summary }}</p>
        </section>
        {% endif %}
        
        {% if experience %}
        <section class="section">
            <h2 class="section-title">Work Experience</h2>
            {% for exp in experience %}
            <div class="experience-item">
                <div class="item-header">
                    <div>
                        <span class="item-title">{{ exp.title }}</span>
                        <span class="item-subtitle"> | {{ exp.company }}</span>
                    </div>
                    <span class="item-date">{{ exp.start_date }} - {{ exp.end_date or 'Present' }}</span>
                </div>
                {% if exp.location %}<p class="item-subtitle">{{ exp.location }}</p>{% endif %}
                {% if exp.description %}
                <ul class="item-description">
                    {% for desc in exp.description %}
                    <li>{{ desc }}</li>
                    {% endfor %}
                </ul>
                {% endif %}
            </div>
            {% endfor %}
        </section>
        {% endif %}
        
        {% if skills %}
        <section class="section">
            <h2 class="section-title">Skills</h2>
            <div class="skills-container">
                {% for skill_group in skills %}
                <div class="skill-category">
                    <p class="skill-category-title">{{ skill_group.category }}</p>
                    <div class="skill-tags">
                        {% for skill in skill_group.items %}
                        <span class="skill-tag">{{ skill }}</span>
                        {% endfor %}
                    </div>
                </div>
                {% endfor %}
            </div>
        </section>
        {% endif %}
        
        {% if education %}
        <section class="section">
            <h2 class="section-title">Education</h2>
            {% for edu in education %}
            <div class="education-item">
                <div class="item-header">
                    <div>
                        <span class="item-title">{{ edu.degree }}</span>
                        {% if edu.field %}<span class="item-subtitle"> in {{ edu.field }}</span>{% endif %}
                    </div>
                    <span class="item-date">{{ edu.year }}</span>
                </div>
                <p class="item-subtitle">{{ edu.institution }}</p>
                {% if edu.gpa %}<p class="item-subtitle">GPA: {{ edu.gpa }}</p>{% endif %}
            </div>
            {% endfor %}
        </section>
        {% endif %}
        
        {% if projects %}
        <section class="section">
            <h2 class="section-title">Projects</h2>
            {% for project in projects %}
            <div class="project-item">
                <div class="item-header">
                    <span class="item-title">{{ project.name }}</span>
                    {% if project.url %}<a href="{{ project.url }}" class="item-subtitle">View Project</a>{% endif %}
                </div>
                <p class="item-subtitle">{{ project.description }}</p>
                {% if project.technologies %}
                <div class="skill-tags" style="margin-top: 5px;">
                    {% for tech in project.technologies %}
                    <span class="skill-tag">{{ tech }}</span>
                    {% endfor %}
                </div>
                {% endif %}
            </div>
            {% endfor %}
        </section>
        {% endif %}
        
        {% if certifications %}
        <section class="section">
            <h2 class="section-title">Certifications</h2>
            <div class="certifications-list">
                {% for cert in certifications %}
                <span class="cert-item">{{ cert }}</span>
                {% endfor %}
            </div>
        </section>
        {% endif %}
        
        {% if languages %}
        <section class="section">
            <h2 class="section-title">Languages</h2>
            <div class="languages-list">
                {% for lang in languages %}
                <span class="lang-item">{{ lang }}</span>
                {% endfor %}
            </div>
        </section>
        {% endif %}
    </div>
</body>
</html>
'''
        
        # ATS-Friendly Template (Simple, parseable)
        ats_template = '''
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>{{ name }} - Resume</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            font-size: 11pt;
            line-height: 1.4;
            color: #000;
            max-width: 800px;
            margin: 0 auto;
            padding: 30px;
        }
        
        h1 { font-size: 18pt; margin-bottom: 5px; }
        h2 { font-size: 12pt; margin-top: 15px; margin-bottom: 8px; border-bottom: 1px solid #000; }
        h3 { font-size: 11pt; margin-bottom: 3px; }
        
        .contact { margin-bottom: 15px; }
        .contact span { margin-right: 15px; }
        
        .item { margin-bottom: 12px; }
        .item-header { margin-bottom: 3px; }
        .date { float: right; }
        
        ul { margin: 5px 0; padding-left: 20px; }
        li { margin-bottom: 2px; }
        
        .skills-list { margin: 0; padding: 0; list-style: none; }
        .skills-list li { display: inline; }
        .skills-list li:after { content: " • "; }
        .skills-list li:last-child:after { content: ""; }
    </style>
</head>
<body>
    <h1>{{ name }}</h1>
    <div class="contact">
        {% if email %}<span>{{ email }}</span>{% endif %}
        {% if phone %}<span>{{ phone }}</span>{% endif %}
        {% if location %}<span>{{ location }}</span>{% endif %}
        {% if linkedin %}<span>{{ linkedin }}</span>{% endif %}
    </div>
    
    {% if summary %}
    <h2>SUMMARY</h2>
    <p>{{ summary }}</p>
    {% endif %}
    
    {% if experience %}
    <h2>EXPERIENCE</h2>
    {% for exp in experience %}
    <div class="item">
        <div class="item-header">
            <h3>{{ exp.title }} - {{ exp.company }}</h3>
            <span class="date">{{ exp.start_date }} - {{ exp.end_date or 'Present' }}</span>
        </div>
        {% if exp.description %}
        <ul>
            {% for desc in exp.description %}
            <li>{{ desc }}</li>
            {% endfor %}
        </ul>
        {% endif %}
    </div>
    {% endfor %}
    {% endif %}
    
    {% if education %}
    <h2>EDUCATION</h2>
    {% for edu in education %}
    <div class="item">
        <h3>{{ edu.degree }}{% if edu.field %} in {{ edu.field }}{% endif %}</h3>
        <p>{{ edu.institution }} - {{ edu.year }}</p>
    </div>
    {% endfor %}
    {% endif %}
    
    {% if skills %}
    <h2>SKILLS</h2>
    {% for skill_group in skills %}
    <p><strong>{{ skill_group.category }}:</strong> {{ skill_group.items | join(', ') }}</p>
    {% endfor %}
    {% endif %}
    
    {% if certifications %}
    <h2>CERTIFICATIONS</h2>
    <ul>
        {% for cert in certifications %}
        <li>{{ cert }}</li>
        {% endfor %}
    </ul>
    {% endif %}
</body>
</html>
'''
        
        # Save templates
        templates_to_save = {
            'modern.html': modern_template,
            'ats_friendly.html': ats_template,
            'professional.html': modern_template,  # Use modern as base
            'creative.html': modern_template,
            'minimal.html': ats_template
        }
        
        for filename, content in templates_to_save.items():
            template_path = template_dir / filename
            if not template_path.exists():
                template_path.write_text(content)
    
    async def generate_resume(
        self,
        data: Dict[str, Any],
        template_name: str = 'modern',
        output_format: str = 'pdf'
    ) -> bytes:
        """Generate resume from template"""
        
        if template_name not in self.templates:
            template_name = 'modern'
        
        template = self.env.get_template(self.templates[template_name])
        
        # Prepare data for template
        template_data = self._prepare_template_data(data)
        
        # Render HTML
        html_content = template.render(**template_data)
        
        if output_format == 'html':
            return html_content.encode('utf-8')
        elif output_format == 'pdf':
            return self._html_to_pdf(html_content)
        else:
            raise ValueError(f"Unsupported format: {output_format}")
    
    def _prepare_template_data(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """Prepare and validate template data"""
        
        # Format skills properly
        skills = data.get('skills', {})
        if isinstance(skills, dict):
            formatted_skills = [
                {
                    'category': category.replace('_', ' ').title(),
                    'items': skill_list
                }
                for category, skill_list in skills.items()
                if skill_list
            ]
        else:
            formatted_skills = skills
        
        return {
            'name': data.get('name', 'Your Name'),
            'title': data.get('title', data.get('professional_title', '')),
            'email': data.get('contact', {}).get('email', data.get('email', '')),
            'phone': data.get('contact', {}).get('phone', data.get('phone', '')),
            'location': data.get('location', ''),
            'linkedin': data.get('contact', {}).get('linkedin', data.get('linkedin', '')),
            'github': data.get('contact', {}).get('github', data.get('github', '')),
            'website': data.get('website', ''),
            'summary': data.get('summary', ''),
            'experience': data.get('experience', []),
            'education': data.get('education', []),
            'skills': formatted_skills,
            'certifications': data.get('certifications', []),
            'projects': data.get('projects', []),
            'languages': data.get('languages', []),
            'awards': data.get('awards', [])
        }
    
    def _html_to_pdf(self, html_content: str) -> bytes:
        """Convert HTML to PDF using WeasyPrint"""
        font_config = FontConfiguration()
        html = HTML(string=html_content)
        
        css = CSS(string='''
            @page {
                size: A4;
                margin: 1cm;
            }
        ''', font_config=font_config)
        
        pdf_bytes = html.write_pdf(stylesheets=[css], font_config=font_config)
        return pdf_bytes
    
    async def get_all_templates(self) -> List[Dict[str, Any]]:
        """Get list of available templates with previews"""
        return [
            {
                'id': 'modern',
                'name': 'Modern',
                'description': 'Clean, modern design with color accents',
                'preview_image': '/static/templates/modern-preview.png'
            },
            {
                'id': 'professional',
                'name': 'Professional',
                'description': 'Traditional professional layout',
                'preview_image': '/static/templates/professional-preview.png'
            },
            {
                'id': 'ats_friendly',
                'name': 'ATS Friendly',
                'description': 'Simple format optimized for ATS systems',
                'preview_image': '/static/templates/ats-preview.png'
            },
            {
                'id': 'minimal',
                'name': 'Minimal',
                'description': 'Clean and minimalistic design',
                'preview_image': '/static/templates/minimal-preview.png'
            },
            {
                'id': 'creative',
                'name': 'Creative',
                'description': 'Stand out with creative styling',
                'preview_image': '/static/templates/creative-preview.png'
            }
        ]
    
    async def preview_template(
        self,
        template_name: str,
        data: Optional[Dict[str, Any]] = None
    ) -> str:
        """Generate HTML preview of template"""
        
        # Use sample data if none provided
        if not data:
            data = self._get_sample_data()
        
        html_bytes = await self.generate_resume(data, template_name, 'html')
        return html_bytes.decode('utf-8')
    
    def _get_sample_data(self) -> Dict[str, Any]:
        """Get sample data for template preview"""
        return {
            'name': 'John Doe',
            'title': 'Senior Software Engineer',
            'email': 'john.doe@email.com',
            'phone': '+91 9876543210',
            'location': 'Bangalore, India',
            'linkedin': 'https://linkedin.com/in/johndoe',
            'github': 'https://github.com/johndoe',
            'summary': 'Experienced software engineer with 5+ years of expertise in full-stack development. Passionate about building scalable applications and mentoring junior developers.',
            'experience': [
                {
                    'title': 'Senior Software Engineer',
                    'company': 'Tech Corp',
                    'start_date': 'Jan 2021',
                    'end_date': 'Present',
                    'description': [
                        'Led development of microservices architecture serving 1M+ users',
                        'Reduced API response time by 40% through optimization',
                        'Mentored team of 5 junior developers'
                    ]
                },
                {
                    'title': 'Software Engineer',
                    'company': 'StartupXYZ',
                    'start_date': 'Jun 2018',
                    'end_date': 'Dec 2020',
                    'description': [
                        'Developed RESTful APIs using Python and FastAPI',
                        'Implemented CI/CD pipelines reducing deployment time by 60%'
                    ]
                }
            ],
            'education': [
                {
                    'degree': 'B.Tech',
                    'field': 'Computer Science',
                    'institution': 'Indian Institute of Technology',
                    'year': '2018',
                    'gpa': '8.5/10'
                }
            ],
            'skills': {
                'programming_languages': ['Python', 'JavaScript', 'TypeScript', 'Java'],
                'web_technologies': ['React', 'Node.js', 'FastAPI', 'Django'],
                'databases': ['PostgreSQL', 'MongoDB', 'Redis'],
                'cloud': ['AWS', 'Docker', 'Kubernetes']
            },
            'certifications': [
                'AWS Solutions Architect',
                'Google Cloud Professional'
            ],
            'languages': ['English (Fluent)', 'Hindi (Native)', 'Kannada (Conversational)']
        }