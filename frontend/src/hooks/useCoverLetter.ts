// src/hooks/useCoverLetter.ts
import { useMutation } from '@tanstack/react-query';
import { builderService } from '@/services/builderService';
import toast from 'react-hot-toast';

export const useCoverLetter = () => {
  const generateMutation = useMutation({
    mutationFn: async ({
      resumeData,
      jobDetails,
      tone,
      customPoints,
    }: {
      resumeData: any;
      jobDetails: any;
      tone?: string;
      customPoints?: string[];
    }) => {
      return builderService.generateCoverLetter(
        resumeData,
        jobDetails,
        tone,
        customPoints
      );
    },
    onSuccess: () => {
      toast.success('Cover letter generated!');
    },
    onError: () => {
      toast.error('Failed to generate cover letter');
    },
  });

  const downloadMutation = useMutation({
    mutationFn: async ({
      resumeData,
      jobDetails,
      tone,
    }: {
      resumeData: any;
      jobDetails: any;
      tone?: string;
    }) => {
      const blob = await builderService.downloadCoverLetter(
        resumeData,
        jobDetails,
        tone
      );
      
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'cover_letter.pdf';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      return true;
    },
    onSuccess: () => {
      toast.success('Cover letter downloaded!');
    },
    onError: () => {
      toast.error('Failed to download');
    },
  });

  return {
    generate: generateMutation.mutate,
    download: downloadMutation.mutate,
    isGenerating: generateMutation.isPending,
    isDownloading: downloadMutation.isPending,
    generatedContent: generateMutation.data,
  };
};