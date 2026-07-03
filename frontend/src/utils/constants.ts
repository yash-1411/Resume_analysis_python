// src/utils/constants.ts

export const SUPPORTED_FILE_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export const SKILL_CATEGORIES = [
  'programming_languages',
  'web_technologies',
  'databases',
  'cloud_platforms',
  'data_science',
  'tools',
  'soft_skills',
];

export const JOB_SOURCES = ['linkedin', 'naukri', 'indeed'];

export const COVER_LETTER_TONES = [
  { id: 'professional', label: 'Professional' },
  { id: 'enthusiastic', label: 'Enthusiastic' },
  { id: 'conversational', label: 'Conversational' },
  { id: 'formal', label: 'Formal' },
];

export const RESUME_TEMPLATES = [
  { id: 'modern', label: 'Modern' },
  { id: 'professional', label: 'Professional' },
  { id: 'ats_friendly', label: 'ATS Friendly' },
  { id: 'minimal', label: 'Minimal' },
  { id: 'creative', label: 'Creative' },
];