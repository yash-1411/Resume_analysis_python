// src/services/builderService.ts
import api from './api';
import { ResumeTemplate, CoverLetterContent } from '@/types';

export const builderService = {
  // Generate resume
  async generateResume(
    data: any,
    template: string = 'modern',
    format: string = 'pdf'
  ): Promise<Blob> {
    const response = await api.post(
      '/builder/resume/generate',
      data,
      {
        params: { template, format },
        responseType: 'blob',
      }
    );
    return response.data;
  },

  // Preview resume
  async previewResume(
    data: any,
    template: string = 'modern'
  ): Promise<{ html: string }> {
    const response = await api.post('/builder/resume/preview', data, {
      params: { template },
    });
    return response.data;
  },

  // Get templates
  async getTemplates(): Promise<ResumeTemplate[]> {
    const response = await api.get('/builder/resume/templates');
    return response.data;
  },

  // Generate cover letter
  async generateCoverLetter(
    resumeData: any,
    jobDetails: any,
    tone: string = 'professional',
    customPoints?: string[]
  ): Promise<{ content: CoverLetterContent; preview_html: any }> {
    const response = await api.post('/builder/cover-letter/generate', {
      resume_data: resumeData,
      job_details: jobDetails,
      tone,
      custom_points: customPoints,
    });
    return response.data;
  },

  // Download cover letter
  async downloadCoverLetter(
    resumeData: any,
    jobDetails: any,
    tone: string = 'professional'
  ): Promise<Blob> {
    const response = await api.post(
      '/builder/cover-letter/download',
      {
        resume_data: resumeData,
        job_details: jobDetails,
        tone,
      },
      {
        responseType: 'blob',
      }
    );
    return response.data;
  },

  // Generate variations
  async generateVariations(
    resumeData: any,
    jobDetails: any,
    count: number = 3
  ) {
    const response = await api.post('/builder/cover-letter/variations', {
      resume_data: resumeData,
      job_details: jobDetails,
      count,
    });
    return response.data;
  },
};