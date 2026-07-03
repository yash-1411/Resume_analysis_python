// src/app/cover-letter/page.tsx
'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useResumeStore } from '@/store/resumeStore';
import { CoverLetterForm } from '@/components/cover-letter/CoverLetterForm';
import { CoverLetterPreview } from '@/components/cover-letter/CoverLetterPreview';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { builderService } from '@/services/builderService';
import { FileText, AlertCircle, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function CoverLetterPage() {
  const { parsedResume } = useResumeStore();
  const [generatedContent, setGeneratedContent] = useState<any>(null);
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    if (!generatedContent || !parsedResume) return;

    setDownloading(true);
    try {
      const blob = await builderService.downloadCoverLetter(
        parsedResume,
        generatedContent.jobDetails || {},
        'professional'
      );

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'cover_letter.pdf';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast.success('Cover letter downloaded!');
    } catch (error) {
      toast.error('Failed to download');
    } finally {
      setDownloading(false);
    }
  };

  // Show message if no resume analyzed
  if (!parsedResume) {
    return (
      <div className="section">
        <div className="container max-w-2xl">
          <Card className="text-center py-12">
            <AlertCircle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Resume Required
            </h2>
            <p className="text-gray-600 mb-6">
              Please analyze your resume first to generate a personalized cover letter.
            </p>
            <Link href="/analyze">
              <Button rightIcon={<ArrowRight className="w-4 h-4" />}>
                Analyze Resume
              </Button>
            </Link>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="section bg-gray-50 min-h-screen">
      <div className="container">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
            Cover Letter Generator
          </h1>
          <p className="text-gray-600">
            Create a personalized cover letter for your job application
          </p>
        </div>

        {/* Profile Badge */}
        <Card className="mb-8 bg-primary-50 border-primary-100">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary-600 rounded-full flex items-center justify-center text-white font-semibold text-lg">
              {parsedResume.name?.[0] || '?'}
            </div>
            <div>
              <p className="font-medium text-gray-900">{parsedResume.name}</p>
              <p className="text-sm text-gray-600">
                {parsedResume.experience?.[0]?.title || 'Professional'} •{' '}
                {parsedResume.total_experience_years} years experience
              </p>
            </div>
            <Badge variant="success" className="ml-auto">
              Resume Loaded
            </Badge>
          </div>
        </Card>

        {/* Main Content */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Form */}
          <div>
            <CoverLetterForm onGenerated={setGeneratedContent} />
          </div>

          {/* Preview */}
          <div className="lg:sticky lg:top-24 h-fit">
            <AnimatePresence mode="wait">
              {generatedContent ? (
                <motion.div
                  key="preview"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  <CoverLetterPreview
                    content={generatedContent.content}
                    onRegenerate={() => setGeneratedContent(null)}
                    onDownload={handleDownload}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="placeholder"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <Card className="h-96 flex items-center justify-center">
                    <div className="text-center text-gray-500">
                      <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>Fill in job details to generate your cover letter</p>
                    </div>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}