// src/app/builder/page.tsx
'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useBuilderStore } from '@/store/builderStore';
import { useResumeStore } from '@/store/resumeStore';
import { ResumeForm } from '@/components/builder/ResumeForm';
import { TemplateSelector } from '@/components/builder/TemplateSelector';
import { ResumePreview } from '@/components/builder/ResumePreview';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { Upload, Wand2 } from 'lucide-react';

export default function BuilderPage() {
  const { importFromParsed, resetBuilder } = useBuilderStore();
  const { parsedResume } = useResumeStore();
  const [showImportModal, setShowImportModal] = useState(false);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [step, setStep] = useState<'build' | 'preview'>('build');

  const handleImportFromAnalysis = () => {
    if (parsedResume) {
      importFromParsed(parsedResume);
      setShowImportModal(false);
    }
  };

  return (
    <div className="section bg-gray-50 min-h-screen">
      <div className="container">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
              Resume Builder
            </h1>
            <p className="text-gray-600">
              Create a professional resume in minutes
            </p>
          </div>

          <div className="flex gap-2">
            {parsedResume && (
              <Button
                variant="outline"
                onClick={() => setShowImportModal(true)}
                leftIcon={<Upload className="w-4 h-4" />}
              >
                Import from Analysis
              </Button>
            )}
            <Button
              variant="outline"
              onClick={() => setShowTemplateModal(true)}
              leftIcon={<Wand2 className="w-4 h-4" />}
            >
              Change Template
            </Button>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Form */}
          <div>
            <ResumeForm onComplete={() => setStep('preview')} />
          </div>

          {/* Preview */}
          <div className="lg:sticky lg:top-24 h-fit">
            <Card className="h-[600px]">
              <ResumePreview />
            </Card>
          </div>
        </div>

        {/* Import Modal */}
        <Modal
          isOpen={showImportModal}
          onClose={() => setShowImportModal(false)}
          title="Import from Resume Analysis"
        >
          <div className="space-y-4">
            <p className="text-gray-600">
              Import data from your previously analyzed resume to quickly fill the form.
            </p>
            {parsedResume && (
              <Card className="bg-gray-50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                    <span className="text-primary-600 font-semibold">
                      {parsedResume.name?.[0] || '?'}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{parsedResume.name}</p>
                    <p className="text-sm text-gray-500">
                      {parsedResume.total_experience_years} years experience
                    </p>
                  </div>
                </div>
              </Card>
            )}
            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={() => setShowImportModal(false)}>
                Cancel
              </Button>
              <Button onClick={handleImportFromAnalysis}>
                Import Data
              </Button>
            </div>
          </div>
        </Modal>

        {/* Template Modal */}
        <Modal
          isOpen={showTemplateModal}
          onClose={() => setShowTemplateModal(false)}
          title="Choose Template"
          size="xl"
        >
          <TemplateSelector />
          <div className="flex justify-end mt-6">
            <Button onClick={() => setShowTemplateModal(false)}>
              Done
            </Button>
          </div>
        </Modal>
      </div>
    </div>
  );
}