// src/components/resume/ResumeScore.tsx
'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { CircularProgress, Progress } from '@/components/ui/Progress';
import { ResumeScores } from '@/types';

interface ResumeScoreProps {
  overallScore: number;
  scores: ResumeScores;
}

export const ResumeScore: React.FC<ResumeScoreProps> = ({
  overallScore,
  scores,
}) => {
  const scoreCategories = [
    { key: 'format', label: 'Format & Structure', icon: '📄' },
    { key: 'content', label: 'Content Quality', icon: '✍️' },
    { key: 'keywords', label: 'Keywords & Skills', icon: '🔑' },
    { key: 'experience', label: 'Experience', icon: '💼' },
    { key: 'education', label: 'Education', icon: '🎓' },
    { key: 'ats_compatibility', label: 'ATS Compatibility', icon: '🤖' },
  ];

  const getScoreLabel = (score: number) => {
    if (score >= 80) return { text: 'Excellent', color: 'text-green-600' };
    if (score >= 60) return { text: 'Good', color: 'text-blue-600' };
    if (score >= 40) return { text: 'Fair', color: 'text-yellow-600' };
    return { text: 'Needs Work', color: 'text-red-600' };
  };

  const overallLabel = getScoreLabel(overallScore);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Resume Score</CardTitle>
      </CardHeader>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Overall Score */}
        <div className="flex flex-col items-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', delay: 0.2 }}
          >
            <CircularProgress value={overallScore} size={160} strokeWidth={12} />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-4 text-center"
          >
            <p className={`text-lg font-semibold ${overallLabel.color}`}>
              {overallLabel.text}
            </p>
            <p className="text-sm text-gray-500">Overall Score</p>
          </motion.div>
        </div>

        {/* Individual Scores */}
        <div className="flex-1 space-y-4">
          {scoreCategories.map((category, index) => {
            const score = scores[category.key as keyof ResumeScores] || 0;
            const label = getScoreLabel(score);

            return (
              <motion.div
                key={category.key}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-gray-700 flex items-center gap-2">
                    <span>{category.icon}</span>
                    {category.label}
                  </span>
                  <span className={`text-sm font-semibold ${label.color}`}>
                    {Math.round(score)}%
                  </span>
                </div>
                <Progress value={score} size="sm" />
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Score Legend */}
      <div className="mt-6 pt-4 border-t border-gray-100">
        <div className="flex flex-wrap gap-4 justify-center text-sm">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-green-500" />
            <span className="text-gray-600">80-100: Excellent</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-blue-500" />
            <span className="text-gray-600">60-79: Good</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-yellow-500" />
            <span className="text-gray-600">40-59: Fair</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <span className="text-gray-600">0-39: Needs Work</span>
          </div>
        </div>
      </div>
    </Card>
  );
};