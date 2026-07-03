// src/store/resumeStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ParsedResume, ResumeAnalysis, Job } from '@/types';

interface ResumeState {
  // Uploaded resume data
  parsedResume: ParsedResume | null;
  analysis: ResumeAnalysis | null;
  matchingJobs: Job[];
  fileId: string | null;
  language: string;
  
  // Loading states
  isUploading: boolean;
  isAnalyzing: boolean;
  
  // Actions
  setResumeData: (data: {
    parsedResume: ParsedResume;
    analysis: ResumeAnalysis;
    matchingJobs: Job[];
    fileId: string;
    language: string;
  }) => void;
  setUploading: (status: boolean) => void;
  setAnalyzing: (status: boolean) => void;
  clearResume: () => void;
}

export const useResumeStore = create<ResumeState>()(
  persist(
    (set) => ({
      parsedResume: null,
      analysis: null,
      matchingJobs: [],
      fileId: null,
      language: 'english',
      isUploading: false,
      isAnalyzing: false,

      setResumeData: (data) =>
        set({
          parsedResume: data.parsedResume,
          analysis: data.analysis,
          matchingJobs: data.matchingJobs,
          fileId: data.fileId,
          language: data.language,
        }),

      setUploading: (status) => set({ isUploading: status }),
      setAnalyzing: (status) => set({ isAnalyzing: status }),
      
      clearResume: () =>
        set({
          parsedResume: null,
          analysis: null,
          matchingJobs: [],
          fileId: null,
          language: 'english',
        }),
    }),
    {
      name: 'resume-storage',
      partialize: (state) => ({
        parsedResume: state.parsedResume,
        analysis: state.analysis,
        fileId: state.fileId,
      }),
    }
  )
);