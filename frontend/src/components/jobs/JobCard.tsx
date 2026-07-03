// src/components/jobs/JobCard.tsx
'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  MapPin,
  Building2,
  Clock,
  ExternalLink,
  Briefcase,
  DollarSign,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Progress } from '@/components/ui/Progress';
import { Job } from '@/types';

interface JobCardProps {
  job: Job;
  index?: number;
}

export const JobCard: React.FC<JobCardProps> = ({ job, index = 0 }) => {
  const sourceColors: Record<string, string> = {
    linkedin: 'bg-blue-600',
    naukri: 'bg-purple-600',
    indeed: 'bg-indigo-600',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Card hover className="h-full">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <Badge
                  className={`${sourceColors[job.source] || 'bg-gray-600'} text-white`}
                  size="sm"
                >
                  {job.source}
                </Badge>
                {job.match_score !== undefined && (
                  <Badge variant="success" size="sm">
                    {job.match_score}% match
                  </Badge>
                )}
              </div>
              <h3 className="text-lg font-semibold text-gray-900 line-clamp-2">
                {job.title}
              </h3>
            </div>
          </div>

          {/* Company & Location */}
          <div className="space-y-2 mb-4">
            <div className="flex items-center gap-2 text-gray-600">
              <Building2 className="w-4 h-4" />
              <span className="text-sm">{job.company}</span>
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <MapPin className="w-4 h-4" />
              <span className="text-sm">{job.location}</span>
            </div>
            {job.experience && (
              <div className="flex items-center gap-2 text-gray-600">
                <Briefcase className="w-4 h-4" />
                <span className="text-sm">{job.experience}</span>
              </div>
            )}
            {job.salary && (
              <div className="flex items-center gap-2 text-gray-600">
                <DollarSign className="w-4 h-4" />
                <span className="text-sm">{job.salary}</span>
              </div>
            )}
          </div>

          {/* Match Score Bar */}
          {job.match_score !== undefined && (
            <div className="mb-4">
              <div className="flex items-center justify-between text-sm mb-1">
                <span className="text-gray-600">Match Score</span>
                <span className="font-medium">{job.match_score}%</span>
              </div>
              <Progress value={job.match_score} size="sm" />
            </div>
          )}

          {/* Matching Skills */}
          {job.matching_skills && job.matching_skills.length > 0 && (
            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-2">Matching Skills:</p>
              <div className="flex flex-wrap gap-1">
                {job.matching_skills.slice(0, 5).map((skill, i) => (
                  <Badge key={i} variant="success" size="sm">
                    {skill}
                  </Badge>
                ))}
                {job.matching_skills.length > 5 && (
                  <Badge variant="default" size="sm">
                    +{job.matching_skills.length - 5} more
                  </Badge>
                )}
              </div>
            </div>
          )}

          {/* Missing Skills */}
          {job.missing_skills && job.missing_skills.length > 0 && (
            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-2">Skills to Learn:</p>
              <div className="flex flex-wrap gap-1">
                {job.missing_skills.slice(0, 3).map((skill, i) => (
                  <Badge key={i} variant="warning" size="sm">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Action */}
          <div className="mt-auto pt-4">
            {job.url ? (
              <Button
                as="a"
                href={job.url}
                target="_blank"
                rel="noopener noreferrer"
                variant="outline"
                className="w-full"
                rightIcon={<ExternalLink className="w-4 h-4" />}
              >
                View Job
              </Button>
            ) : (
              <Button variant="secondary" className="w-full" disabled>
                No Link Available
              </Button>
            )}
          </div>
        </div>
      </Card>
    </motion.div>
  );
};