// src/components/resume/ResumeUploader.tsx
'use client';

import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, X, Loader2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { resumeService } from '@/services/resumeService';
import { useResumeStore } from '@/store/resumeStore';
import toast from 'react-hot-toast';

interface ResumeUploaderProps {
  onUploadComplete?: () => void;
}

export const ResumeUploader: React.FC<ResumeUploaderProps> = ({ onUploadComplete }) => {
  const [file, setFile] = useState<File | null>(null);
  const [targetRole, setTargetRole] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  
  const { setResumeData, setUploading, isUploading } = useResumeStore();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024, // 10MB
  });

  const handleUpload = async () => {
    if (!file) {
      toast.error('Please select a file first');
      return;
    }

    setUploading(true);
    
    try {
      const result = await resumeService.uploadResume(
        file,
        targetRole || undefined,
        jobDescription || undefined
      );

      setResumeData({
        parsedResume: result.parsed_data,
        analysis: result.analysis,
        matchingJobs: result.matching_jobs,
        fileId: result.file_id,
        language: result.language,
      });

      toast.success('Resume analyzed successfully!');
      onUploadComplete?.();
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to analyze resume');
    } finally {
      setUploading(false);
    }
  };

  const removeFile = () => {
    setFile(null);
  };

  return (
    <Card className="max-w-2xl mx-auto">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Upload Your Resume</h2>
        <p className="text-gray-600 mt-2">
          Get instant AI-powered analysis and job recommendations
        </p>
        <p className="text-sm text-primary-600 mt-1">
          Supports English and Kannada resumes
        </p>
      </div>

      {/* Dropzone */}
      <div
        {...getRootProps()}
        className={`
          border-2 border-dashed rounded-xl p-8 text-center cursor-pointer
          transition-all duration-200
          ${isDragActive 
            ? 'border-primary-500 bg-primary-50' 
            : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50'
          }
        `}
      >
        <input {...getInputProps()} />
        
        <AnimatePresence mode="wait">
          {file ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex items-center justify-center gap-3"
            >
              <FileText className="w-10 h-10 text-primary-600" />
              <div className="text-left">
                <p className="font-medium text-gray-900">{file.name}</p>
                <p className="text-sm text-gray-500">
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  removeFile();
                }}
                className="p-1 hover:bg-gray-100 rounded-full"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <Upload className="w-12 h-12 mx-auto text-gray-400 mb-4" />
              <p className="text-gray-600">
                {isDragActive ? (
                  'Drop your resume here'
                ) : (
                  <>
                    Drag & drop your resume, or{' '}
                    <span className="text-primary-600 font-medium">browse</span>
                  </>
                )}
              </p>
              <p className="text-sm text-gray-400 mt-2">
                Supports PDF and DOCX (max 10MB)
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Advanced Options */}
      <div className="mt-6">
        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="text-sm text-primary-600 hover:text-primary-700 font-medium"
        >
          {showAdvanced ? 'Hide' : 'Show'} Advanced Options
        </button>

        <AnimatePresence>
          {showAdvanced && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4 space-y-4"
            >
              <Input
                label="Target Role (Optional)"
                placeholder="e.g., Senior Software Engineer"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
              />
              <Textarea
                label="Job Description (Optional)"
                placeholder="Paste the job description for better matching..."
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                rows={4}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Upload Button */}
      <div className="mt-6">
        <Button
          onClick={handleUpload}
          disabled={!file || isUploading}
          isLoading={isUploading}
          className="w-full"
          size="lg"
        >
          {isUploading ? 'Analyzing Resume...' : 'Analyze Resume'}
        </Button>
      </div>

      {/* Info Box */}
      <div className="mt-6 bg-blue-50 rounded-lg p-4 flex gap-3">
        <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-blue-800">
          <p className="font-medium">What you'll get:</p>
          <ul className="mt-1 list-disc list-inside space-y-1">
            <li>Overall resume score with detailed breakdown</li>
            <li>AI-powered recommendations for improvement</li>
            <li>ATS compatibility analysis</li>
            <li>Matching job opportunities from LinkedIn & Naukri</li>
          </ul>
        </div>
      </div>
    </Card>
  );
};