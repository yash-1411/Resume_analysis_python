// src/components/cover-letter/CoverLetterForm.tsx
'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Wand2, Building2, User, FileText } from 'lucide-react';
import { Input, Textarea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ToneSelector } from './ToneSelector';
import { builderService } from '@/services/builderService';
import { useResumeStore } from '@/store/resumeStore';
import toast from 'react-hot-toast';

interface CoverLetterFormProps {
  onGenerated: (content: any) => void;
}

export const CoverLetterForm: React.FC<CoverLetterFormProps> = ({ onGenerated }) => {
  const { parsedResume } = useResumeStore();
  
  const [jobDetails, setJobDetails] = useState({
    title: '',
    company: '',
    hiring_manager: '',
    description: '',
  });
  const [tone, setTone] = useState('professional');
  const [customPoints, setCustomPoints] = useState<string[]>([]);
  const [pointInput, setPointInput] = useState('');
  const [generating, setGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!jobDetails.title || !jobDetails.company) {
      toast.error('Please fill in job title and company');
      return;
    }

    if (!parsedResume) {
      toast.error('Please upload your resume first');
      return;
    }

    setGenerating(true);
    try {
      const result = await builderService.generateCoverLetter(
        parsedResume,
        jobDetails,
        tone,
        customPoints.length > 0 ? customPoints : undefined
      );
      onGenerated(result);
      toast.success('Cover letter generated!');
    } catch (error) {
      console.error('Generation error:', error);
      toast.error('Failed to generate cover letter');
    } finally {
      setGenerating(false);
    }
  };

  const addCustomPoint = () => {
    if (pointInput.trim()) {
      setCustomPoints([...customPoints, pointInput.trim()]);
      setPointInput('');
    }
  };

  const removeCustomPoint = (index: number) => {
    setCustomPoints(customPoints.filter((_, i) => i !== index));
  };

  return (
    <Card>
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-1">
            Generate Cover Letter
          </h3>
          <p className="text-sm text-gray-500">
            Enter job details to create a personalized cover letter
          </p>
        </div>

        {/* Job Details */}
        <div className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <Input
              label="Job Title *"
              placeholder="Senior Software Engineer"
              value={jobDetails.title}
              onChange={(e) =>
                setJobDetails({ ...jobDetails, title: e.target.value })
              }
              leftIcon={<FileText className="w-4 h-4 text-gray-400" />}
            />
            <Input
              label="Company Name *"
              placeholder="Google"
              value={jobDetails.company}
              onChange={(e) =>
                setJobDetails({ ...jobDetails, company: e.target.value })
              }
              leftIcon={<Building2 className="w-4 h-4 text-gray-400" />}
            />
          </div>

          <Input
            label="Hiring Manager (Optional)"
            placeholder="John Smith"
            value={jobDetails.hiring_manager}
            onChange={(e) =>
              setJobDetails({ ...jobDetails, hiring_manager: e.target.value })
            }
            leftIcon={<User className="w-4 h-4 text-gray-400" />}
          />

          <Textarea
            label="Job Description"
            placeholder="Paste the job description here for better personalization..."
            value={jobDetails.description}
            onChange={(e) =>
              setJobDetails({ ...jobDetails, description: e.target.value })
            }
            rows={5}
          />
        </div>

        {/* Tone Selection */}
        <ToneSelector selectedTone={tone} onSelect={setTone} />

        {/* Custom Points */}
        <div className="space-y-3">
          <label className="block text-sm font-medium text-gray-700">
            Key Points to Highlight (Optional)
          </label>
          
          {customPoints.length > 0 && (
            <div className="space-y-2">
              {customPoints.map((point, index) => (
                <div
                  key={index}
                  className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2"
                >
                  <span className="flex-1 text-sm text-gray-700">{point}</span>
                  <button
                    onClick={() => removeCustomPoint(index)}
                    className="text-red-500 hover:text-red-700"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex gap-2">
            <Input
              placeholder="e.g., Led a team of 10 developers"
              value={pointInput}
              onChange={(e) => setPointInput(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addCustomPoint();
                }
              }}
              className="flex-1"
            />
            <Button variant="outline" onClick={addCustomPoint}>
              Add
            </Button>
          </div>
        </div>

        {/* Generate Button */}
        <Button
          onClick={handleGenerate}
          isLoading={generating}
          className="w-full"
          size="lg"
          leftIcon={<Wand2 className="w-5 h-5" />}
        >
          Generate Cover Letter
        </Button>
      </div>
    </Card>
  );
};