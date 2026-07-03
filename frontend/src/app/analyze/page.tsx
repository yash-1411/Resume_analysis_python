// src/app/analyze/page.tsx
'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useResumeStore } from '@/store/resumeStore';
import { ResumeUploader } from '@/components/resume/ResumeUploader';
import { ResumeScore } from '@/components/resume/ResumeScore';
import { ResumeAnalysis } from '@/components/resume/ResumeAnalysis';
import { JobList } from '@/components/jobs/JobList';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { 
  ArrowLeft, 
  Download, 
  Share2, 
  RefreshCw,
  User,
  Mail,
  Phone,
  Linkedin,
  Github,
  MapPin
} from 'lucide-react';

export default function AnalyzePage() {
  const { parsedResume, analysis, matchingJobs, language, clearResume } = useResumeStore();
  const [activeTab, setActiveTab] = useState<'analysis' | 'jobs'>('analysis');

  const handleReset = () => {
    clearResume();
  };

  // Show uploader if no resume analyzed
  if (!parsedResume || !analysis) {
    return (
      <div className="section">
        <div className="container">
          <ResumeUploader />
        </div>
      </div>
    );
  }

  return (
    <div className="section bg-gray-50">
      <div className="container">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleReset}
              leftIcon={<ArrowLeft className="w-4 h-4" />}
              className="mb-2"
            >
              Analyze Another Resume
            </Button>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
              Resume Analysis Results
            </h1>
            <div className="flex items-center gap-2 mt-2">
              <Badge variant="info">{language === 'kannada' ? 'ಕನ್ನಡ' : 'English'}</Badge>
              {parsedResume.name && (
                <span className="text-gray-600">for {parsedResume.name}</span>
              )}
            </div>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" size="sm" leftIcon={<Share2 className="w-4 h-4" />}>
              Share
            </Button>
            <Button variant="outline" size="sm" leftIcon={<Download className="w-4 h-4" />}>
              Download Report
            </Button>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Profile & Score */}
          <div className="space-y-6">
            {/* Profile Summary */}
            <Card>
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <User className="w-8 h-8 text-primary-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="text-xl font-semibold text-gray-900 truncate">
                    {parsedResume.name || 'Unknown'}
                  </h2>
                  <p className="text-gray-600">
                    {parsedResume.experience?.[0]?.title || 'Professional'}
                  </p>
                  <p className="text-sm text-gray-500">
                    {parsedResume.total_experience_years} years experience
                  </p>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-100 space-y-2">
                {parsedResume.contact?.email && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Mail className="w-4 h-4" />
                    <span className="truncate">{parsedResume.contact.email}</span>
                  </div>
                )}
                {parsedResume.contact?.phone && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Phone className="w-4 h-4" />
                    <span>{parsedResume.contact.phone}</span>
                  </div>
                )}
                {parsedResume.contact?.linkedin && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Linkedin className="w-4 h-4" />
                    <a 
                      href={parsedResume.contact.linkedin} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-primary-600 hover:underline truncate"
                    >
                      LinkedIn Profile
                    </a>
                  </div>
                )}
                {parsedResume.contact?.github && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Github className="w-4 h-4" />
                    <a 
                      href={parsedResume.contact.github} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-primary-600 hover:underline truncate"
                    >
                      GitHub Profile
                    </a>
                  </div>
                )}
              </div>
            </Card>

            {/* Score Card */}
            <ResumeScore overallScore={analysis.overall_score} scores={analysis.scores} />

            {/* Skills Summary */}
            <Card>
              <h3 className="font-semibold text-gray-900 mb-4">Detected Skills</h3>
              <div className="space-y-3">
                {Object.entries(parsedResume.skills || {}).map(([category, skills]) => (
                  skills && skills.length > 0 && (
                    <div key={category}>
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
                        {category.replace('_', ' ')}
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {skills.slice(0, 5).map((skill, index) => (
                          <Badge key={index} variant="info" size="sm">
                            {skill}
                          </Badge>
                        ))}
                        {skills.length > 5 && (
                          <Badge variant="default" size="sm">
                            +{skills.length - 5}
                          </Badge>
                        )}
                      </div>
                    </div>
                  )
                ))}
              </div>
            </Card>
          </div>

          {/* Right Column - Analysis & Jobs */}
          <div className="lg:col-span-2">
            {/* Tabs */}
            <div className="flex gap-4 mb-6 border-b border-gray-200">
              <button
                onClick={() => setActiveTab('analysis')}
                className={`pb-3 px-1 font-medium transition-colors ${
                  activeTab === 'analysis'
                    ? 'text-primary-600 border-b-2 border-primary-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Analysis & Recommendations
              </button>
              <button
                onClick={() => setActiveTab('jobs')}
                className={`pb-3 px-1 font-medium transition-colors flex items-center gap-2 ${
                  activeTab === 'jobs'
                    ? 'text-primary-600 border-b-2 border-primary-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Matching Jobs
                {matchingJobs.length > 0 && (
                  <Badge variant="success" size="sm">
                    {matchingJobs.length}
                  </Badge>
                )}
              </button>
            </div>

            {/* Tab Content */}
            <AnimatePresence mode="wait">
              {activeTab === 'analysis' ? (
                <motion.div
                  key="analysis"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                >
                  <ResumeAnalysis analysis={analysis} />
                </motion.div>
              ) : (
                <motion.div
                  key="jobs"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                >
                  <JobList jobs={matchingJobs} title="Jobs Matching Your Profile" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}