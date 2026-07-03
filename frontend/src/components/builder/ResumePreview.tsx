// src/components/builder/ResumePreview.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { Download, Eye, RefreshCw } from 'lucide-react';
import { useBuilderStore } from '@/store/builderStore';
import { builderService } from '@/services/builderService';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import toast from 'react-hot-toast';

export const ResumePreview: React.FC = () => {
  const { selectedTemplate, getResumeData } = useBuilderStore();
  const [previewHtml, setPreviewHtml] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const loadPreview = async () => {
    setLoading(true);
    try {
      const data = getResumeData();
      const result = await builderService.previewResume(data, selectedTemplate);
      setPreviewHtml(result.html);
    } catch (error) {
      console.error('Preview error:', error);
      toast.error('Failed to load preview');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPreview();
  }, [selectedTemplate]);

  const handleDownload = async (format: 'pdf' | 'html') => {
    setDownloading(true);
    try {
      const data = getResumeData();
      const blob = await builderService.generateResume(data, selectedTemplate, format);
      
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${data.name || 'resume'}_resume.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast.success(`Resume downloaded as ${format.toUpperCase()}`);
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Failed to download resume');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-900">Preview</h3>
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={loadPreview}
            leftIcon={<RefreshCw className="w-4 h-4" />}
          >
            Refresh
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleDownload('html')}
            disabled={downloading}
          >
            HTML
          </Button>
          <Button
            size="sm"
            onClick={() => handleDownload('pdf')}
            disabled={downloading}
            isLoading={downloading}
            leftIcon={<Download className="w-4 h-4" />}
          >
            PDF
          </Button>
        </div>
      </div>

      {/* Preview */}
      <div className="flex-1 bg-gray-100 rounded-lg overflow-hidden">
        {loading ? (
          <div className="h-full flex items-center justify-center">
            <Spinner />
          </div>
        ) : previewHtml ? (
          <iframe
            srcDoc={previewHtml}
            className="w-full h-full bg-white"
            title="Resume Preview"
          />
        ) : (
          <div className="h-full flex items-center justify-center text-gray-500">
            <div className="text-center">
              <Eye className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>Fill in your details to see preview</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};