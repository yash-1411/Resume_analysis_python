// src/hooks/useResumeAnalysis.ts
import { useMutation } from '@tanstack/react-query';
import { resumeService } from '@/services/resumeService';
import { useResumeStore } from '@/store/resumeStore';
import toast from 'react-hot-toast';

export const useResumeAnalysis = () => {
  const { setResumeData, setUploading } = useResumeStore();

  const uploadMutation = useMutation({
    mutationFn: async ({
      file,
      targetRole,
      jobDescription,
    }: {
      file: File;
      targetRole?: string;
      jobDescription?: string;
    }) => {
      return resumeService.uploadResume(file, targetRole, jobDescription);
    },
    onMutate: () => {
      setUploading(true);
    },
    onSuccess: (data) => {
      setResumeData({
        parsedResume: data.parsed_data,
        analysis: data.analysis,
        matchingJobs: data.matching_jobs,
        fileId: data.file_id,
        language: data.language,
      });
      toast.success('Resume analyzed successfully!');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to analyze resume');
    },
    onSettled: () => {
      setUploading(false);
    },
  });

  return {
    uploadResume: uploadMutation.mutate,
    isUploading: uploadMutation.isPending,
    error: uploadMutation.error,
  };
};