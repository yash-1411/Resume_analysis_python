// src/types/index.ts

export interface ContactInfo {
  email?: string;
  phone?: string;
  linkedin?: string;
  github?: string;
  website?: string;
}

export interface Experience {
  id?: string;
  title: string;
  company: string;
  location?: string;
  start_date: string;
  end_date?: string;
  current?: boolean;
  description: string[];
}

export interface Education {
  id?: string;
  degree: string;
  field?: string;
  institution: string;
  year: string;
  gpa?: string;
}

export interface Project {
  id?: string;
  name: string;
  description: string;
  url?: string;
  technologies?: string[];
}

export interface Skills {
  programming_languages?: string[];
  web_technologies?: string[];
  databases?: string[];
  cloud_platforms?: string[];
  data_science?: string[];
  soft_skills?: string[];
  [key: string]: string[] | undefined;
}

export interface ParsedResume {
  name?: string;
  title?: string;
  contact: ContactInfo;
  summary?: string;
  skills: Skills;
  experience: Experience[];
  education: Education[];
  certifications: string[];
  projects: Project[];
  total_experience_years: number;
  detected_language: string;
}

export interface ResumeScores {
  format: number;
  content: number;
  keywords: number;
  experience: number;
  education: number;
  ats_compatibility: number;
}

export interface Recommendation {
  category: string;
  priority: 'high' | 'medium' | 'low';
  issue: string;
  recommendation: string;
  impact: string;
}

export interface StrengthWeakness {
  area: string;
  score?: number;
  description: string;
}

export interface SkillGap {
  skill: string;
  importance: 'essential' | 'recommended' | 'nice-to-have';
  category: string;
  learning_resource?: string;
}

export interface ATSAnalysis {
  compatible: boolean;
  score: number;
  issues: { issue: string; fix: string }[];
  passed_checks: string[];
}

export interface ResumeAnalysis {
  scores: ResumeScores;
  overall_score: number;
  recommendations: Recommendation[];
  strengths: StrengthWeakness[];
  weaknesses: StrengthWeakness[];
  skill_gaps: SkillGap[];
  ats_analysis: ATSAnalysis;
}

export interface Job {
  id?: string;
  source: string;
  title: string;
  company: string;
  location: string;
  description?: string;
  url?: string;
  salary?: string;
  experience?: string;
  posted_date?: string;
  match_score?: number;
  matching_skills?: string[];
  missing_skills?: string[];
}

export interface ResumeTemplate {
  id: string;
  name: string;
  description: string;
  preview_image: string;
}

export interface CoverLetterContent {
  opening: string;
  body: string[];
  closing: string;
  body_html: string;
  key_points: string[];
  full_text: string;
}

export interface UploadResponse {
  success: boolean;
  file_id: string;
  language: string;
  parsed_data: ParsedResume;
  analysis: ResumeAnalysis;
  matching_jobs: Job[];
}