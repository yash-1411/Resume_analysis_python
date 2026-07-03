// src/components/cover-letter/CoverLetterPreview.tsx
'use client';

import React from 'react';
import { Download, Copy, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { CoverLetterContent } from '@/types';
import toast from 'react-hot-toast';

interface CoverLetterPreviewProps {
  content: CoverLetterContent;
  onRegenerate?: () => void;
  onDownload?: () => void;
}

export const CoverLetterPreview: React.FC<CoverLetterPreviewProps> = ({
  content,
  onRegenerate,
  onDownload,
}) => {
  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(content.full_text);
      toast.success('Copied to clipboard!');
    } catch (error) {
      toast.error('Failed to copy');
    }
  };

  return (
    <Card>
      {/* Header */}
      <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-100">
        <h3 className="font-semibold text-gray-900">Generated Cover Letter</h3>
        <div className="flex gap-2">
          {onRegenerate && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onRegenerate}
              leftIcon={<RefreshCw className="w-4 h-4" />}
            >
              Regenerate
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={copyToClipboard}
            leftIcon={<Copy className="w-4 h-4" />}
          >
            Copy
          </Button>
          {onDownload && (
            <Button
              size="sm"
              onClick={onDownload}
              leftIcon={<Download className="w-4 h-4" />}
            >
              Download PDF
            </Button>
          )}
        </div>
      </div>

      {/* Content */}
      <div
        className="prose prose-sm max-w-none"
        dangerouslySetInnerHTML={{ __html: content.body_html }}
      />

      {/* Key Points */}
      {content.key_points && content.key_points.length > 0 && (
        <div className="mt-6 pt-4 border-t border-gray-100">
          <p className="text-sm font-medium text-gray-700 mb-2">
            Key Points Highlighted:
          </p>
          <div className="flex flex-wrap gap-2">
            {content.key_points.map((point, index) => (
              <span
                key={index}
                className="px-2 py-1 bg-primary-50 text-primary-700 rounded-full text-xs"
              >
                {point}
              </span>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
};