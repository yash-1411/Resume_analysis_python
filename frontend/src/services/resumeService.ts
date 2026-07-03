// src/services/resumeService.ts
import api from './api';
import { UploadResponse, ResumeAnalysis, ParsedResume } from '@/types';

export const resumeService = {
  // Upload and analyze resume
  async uploadResume(
    file: File,
    targetRole?: string,
    jobDescription?: string
  ): Promise<UploadResponse> {
    const formData = new FormData();
    formData.append('file', file);
    if (targetRole) formData.append('target_role', targetRole);
    if (jobDescription) formData.append('job_description', jobDescription);

    const response = await api.post('/resume/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Analyze resume text
  async analyzeText(
    resumeText: string,
    targetRole?: string,
    jobDescription?: string
  ): Promise<{ parsed_data: ParsedResume; analysis: ResumeAnalysis }> {
    const response = await api.post('/resume/analyze', {
      resume_text: resumeText,
      target_role: targetRole,
      job_description: jobDescription,
    });
    return response.data;
  },

  // Get quick score
  async getQuickScore(
    file: File,
    jobDescription?: string
  ): Promise<{ overall_score: number; scores: any; quick_tips: any[] }> {
    const formData = new FormData();
    formData.append('file', file);
    if (jobDescription) formData.append('job_description', jobDescription);

    const response = await api.post('/resume/score', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Get templates
  async getTemplates() {
    const response = await api.get('/resume/templates');
    return response.data;
  },
};