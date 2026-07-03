// src/components/resume/ResumeAnalysis.tsx
'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Lightbulb,
  ChevronDown,
  ChevronUp,
  Target,
  BookOpen,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ResumeAnalysis as ResumeAnalysisType, Recommendation, SkillGap } from '@/types';

interface ResumeAnalysisProps {
  analysis: ResumeAnalysisType;
}

export const ResumeAnalysis: React.FC<ResumeAnalysisProps> = ({ analysis }) => {
  const [expandedSection, setExpandedSection] = useState<string | null>('recommendations');

  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  return (
    <div className="space-y-6">
      {/* Recommendations */}
      <Card>
        <button
          onClick={() => toggleSection('recommendations')}
          className="w-full flex items-center justify-between p-6"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary-100 rounded-lg">
              <Lightbulb className="w-5 h-5 text-primary-600" />
            </div>
            <div className="text-left">
              <h3 className="font-semibold text-gray-900">Recommendations</h3>
              <p className="text-sm text-gray-500">
                {analysis.recommendations.length} suggestions to improve your resume
              </p>
            </div>
          </div>
          {expandedSection === 'recommendations' ? (
            <ChevronUp className="w-5 h-5 text-gray-400" />
          ) : (
            <ChevronDown className="w-5 h-5 text-gray-400" />
          )}
        </button>

        <AnimatePresence>
          {expandedSection === 'recommendations' && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="px-6 pb-6 space-y-4">
                {analysis.recommendations.map((rec, index) => (
                  <RecommendationCard key={index} recommendation={rec} index={index} />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>

      {/* Strengths & Weaknesses */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Strengths */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-green-500" />
              <CardTitle>Strengths</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {analysis.strengths.map((strength, index) => (
                <motion.li
                  key={index}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-start gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-gray-900">{strength.area}</p>
                    <p className="text-sm text-gray-600">{strength.description}</p>
                  </div>
                </motion.li>
              ))}
              {analysis.strengths.length === 0 && (
                <p className="text-gray-500 text-sm">No significant strengths identified yet.</p>
              )}
            </ul>
          </CardContent>
        </Card>

        {/* Weaknesses */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <XCircle className="w-5 h-5 text-red-500" />
              <CardTitle>Areas to Improve</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {analysis.weaknesses.map((weakness, index) => (
                <motion.li
                  key={index}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-start gap-2"
                >
                  <AlertTriangle className="w-4 h-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-gray-900">{weakness.area}</p>
                    <p className="text-sm text-gray-600">{weakness.description}</p>
                  </div>
                </motion.li>
              ))}
              {analysis.weaknesses.length === 0 && (
                <p className="text-gray-500 text-sm">No major weaknesses found.</p>
              )}
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Skill Gaps */}
      {analysis.skill_gaps.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5 text-orange-500" />
              <CardTitle>Skill Gaps</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4">
              {analysis.skill_gaps.map((gap, index) => (
                <SkillGapCard key={index} gap={gap} />
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* ATS Analysis */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-purple-100 rounded-lg">
                <span className="text-lg">🤖</span>
              </div>
              <div>
                <CardTitle>ATS Compatibility</CardTitle>
                <p className="text-sm text-gray-500">
                  How well your resume works with Applicant Tracking Systems
                </p>
              </div>
            </div>
            <Badge
              variant={analysis.ats_analysis.compatible ? 'success' : 'warning'}
            >
              {analysis.ats_analysis.compatible ? 'ATS Friendly' : 'Needs Improvement'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Passed Checks */}
            {analysis.ats_analysis.passed_checks.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">✅ Passed Checks</h4>
                <ul className="space-y-1">
                  {analysis.ats_analysis.passed_checks.map((check, index) => (
                    <li key={index} className="text-sm text-gray-600 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                      {check}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Issues */}
            {analysis.ats_analysis.issues.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">⚠️ Issues Found</h4>
                <ul className="space-y-2">
                  {analysis.ats_analysis.issues.map((issue, index) => (
                    <li key={index} className="bg-yellow-50 rounded-lg p-3">
                      <p className="text-sm font-medium text-yellow-800">{issue.issue}</p>
                      <p className="text-sm text-yellow-700 mt-1">
                        <span className="font-medium">Fix:</span> {issue.fix}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// Recommendation Card Component
