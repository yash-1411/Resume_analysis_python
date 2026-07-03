// src/services/jobService.ts
import api from './api';
import { Job } from '@/types';

export const jobService = {
  // Search jobs
  async searchJobs(
    skills: string[],
    title?: string,
    location: string = 'India',
    experience: number = 0
  ): Promise<{ total: number; jobs: Job[] }> {
    const response = await api.get('/jobs/search', {
      params: {
        skills: skills.join(','),
        title,
        location,
        experience,
      },
    });
    return response.data;
  },

  // Match jobs with resume
  async matchJobs(
    resumeData: any,
    location: string = 'India'
  ): Promise<{ matched_jobs: Job[]; top_skills_matched: string[] }> {
    const response = await api.post('/jobs/match', resumeData, {
      params: { location },
    });
    return response.data;
  },

  // Get trending jobs
  async getTrendingJobs(location: string = 'Bangalore') {
    const response = await api.get('/jobs/trending', {
      params: { location },
    });
    return response.data;
  },
};