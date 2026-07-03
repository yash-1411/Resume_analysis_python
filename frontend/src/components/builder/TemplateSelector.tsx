// src/components/builder/TemplateSelector.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { useBuilderStore } from '@/store/builderStore';
import { builderService } from '@/services/builderService';
import { ResumeTemplate } from '@/types';
import { Card } from '@/components/ui/Card';
import { Spinner } from '@/components/ui/Spinner';

export const TemplateSelector: React.FC = () => {
  const { selectedTemplate, setTemplate } = useBuilderStore();
  const [templates, setTemplates] = useState<ResumeTemplate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    try {
      const data = await builderService.getTemplates();
      setTemplates(data);
    } catch (error) {
      // Use default templates
      setTemplates([
        {
          id: 'modern',
          name: 'Modern',
          description: 'Clean, modern design with color accents',
          preview_image: '/templates/modern.png',
        },
        {
          id: 'professional',
          name: 'Professional',
          description: 'Traditional professional layout',
          preview_image: '/templates/professional.png',
        },
        {
          id: 'ats_friendly',
          name: 'ATS Friendly',
          description: 'Optimized for Applicant Tracking Systems',
          preview_image: '/templates/ats.png',
        },
        {
          id: 'minimal',
          name: 'Minimal',
          description: 'Clean and minimalistic',
          preview_image: '/templates/minimal.png',
        },
        {
          id: 'creative',
          name: 'Creative',
          description: 'Stand out with unique styling',
          preview_image: '/templates/creative.png',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
      {templates.map((template) => (
        <motion.button
          key={template.id}
          onClick={() => setTemplate(template.id)}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className={`relative rounded-lg overflow-hidden border-2 transition-all ${
            selectedTemplate === template.id
              ? 'border-primary-600 ring-2 ring-primary-100'
              : 'border-gray-200 hover:border-gray-300'
          }`}
        >
          {/* Preview Image */}
          <div className="aspect-[3/4] bg-gray-100 flex items-center justify-center">
            <div className="text-4xl">📄</div>
          </div>

          {/* Info */}
          <div className="p-3 bg-white">
            <p className="font-medium text-gray-900 text-sm">{template.name}</p>
            <p className="text-xs text-gray-500 truncate">{template.description}</p>
          </div>

          {/* Selected Indicator */}
          {selectedTemplate === template.id && (
            <div className="absolute top-2 right-2 w-6 h-6 bg-primary-600 rounded-full flex items-center justify-center">
              <Check className="w-4 h-4 text-white" />
            </div>
          )}
        </motion.button>
      ))}
    </div>
  );
};