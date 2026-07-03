// src/hooks/useJobSearch.ts
import { useQuery, useMutation } from '@tanstack/react-query';
import { jobService } from '@/services/jobService';
import { Job } from '@/types';

export const useJobSearch = (initialSkills: string[] = []) => {
  const searchQuery = useQuery({
    queryKey: ['jobs', 'trending'],
    queryFn: () => jobService.getTrendingJobs(),
    enabled: initialSkills.length === 0,
  });

  const searchMutation = useMutation({
    mutationFn: async ({
      skills,
      title,
      location,
      experience,
    }: {
      skills: string[];
      title?: string;
      location?: string;
      experience?: number;
    }) => {
      return jobService.searchJobs(skills, title, location, experience);
    },
  });

  const matchMutation = useMutation({
    mutationFn: async ({
      resumeData,
      location,
    }: {
      resumeData: any;
      location?: string;
    }) => {
      return jobService.matchJobs(resumeData, location);
    },
  });

  return {
    trendingJobs: searchQuery.data?.trending_jobs || [],
    searchJobs: searchMutation.mutate,
    matchJobs: matchMutation.mutate,
    isSearching: searchMutation.isPending,
    isMatching: matchMutation.isPending,
    searchResults: searchMutation.data?.jobs || [],
    matchResults: matchMutation.data?.matched_jobs || [],
  };
};