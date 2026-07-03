// src/components/jobs/JobList.tsx (continued)
'use client';

import React, { useState } from 'react';
import { Search, Filter, MapPin, Briefcase, SlidersHorizontal } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { JobCard } from './JobCard';
import { Job } from '@/types';

interface JobListProps {
  jobs: Job[];
  title?: string;
  showFilters?: boolean;
}

export const JobList: React.FC<JobListProps> = ({
  jobs,
  title = 'Matching Jobs',
  showFilters = true,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSource, setSelectedSource] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'match' | 'date'>('match');
  const [showFilterPanel, setShowFilterPanel] = useState(false);

  const sources = [...new Set(jobs.map((job) => job.source))];

  const filteredJobs = jobs
    .filter((job) => {
      const matchesSearch =
        job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.company.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesSource = !selectedSource || job.source === selectedSource;
      return matchesSearch && matchesSource;
    })
    .sort((a, b) => {
      if (sortBy === 'match') {
        return (b.match_score || 0) - (a.match_score || 0);
      }
      return 0; // Default order for date
    });

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
          <p className="text-gray-600">
            Found {filteredJobs.length} jobs matching your profile
          </p>
        </div>

        {showFilters && (
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search jobs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <Button
              variant="outline"
              onClick={() => setShowFilterPanel(!showFilterPanel)}
              leftIcon={<SlidersHorizontal className="w-4 h-4" />}
            >
              Filters
            </Button>
          </div>
        )}
      </div>

      {/* Filter Panel */}
      {showFilterPanel && (
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <div className="flex flex-wrap gap-4">
            {/* Source Filter */}
            <div>
              <p className="text-sm font-medium text-gray-700 mb-2">Source</p>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setSelectedSource(null)}
                  className={`px-3 py-1 rounded-full text-sm ${
                    !selectedSource
                      ? 'bg-primary-600 text-white'
                      : 'bg-white border border-gray-300 text-gray-700'
                  }`}
                >
                  All
                </button>
                {sources.map((source) => (
                  <button
                    key={source}
                    onClick={() => setSelectedSource(source)}
                    className={`px-3 py-1 rounded-full text-sm capitalize ${
                      selectedSource === source
                        ? 'bg-primary-600 text-white'
                        : 'bg-white border border-gray-300 text-gray-700'
                    }`}
                  >
                    {source}
                  </button>
                ))}
              </div>
            </div>

            {/* Sort By */}
            <div>
              <p className="text-sm font-medium text-gray-700 mb-2">Sort By</p>
              <div className="flex gap-2">
                <button
                  onClick={() => setSortBy('match')}
                  className={`px-3 py-1 rounded-full text-sm ${
                    sortBy === 'match'
                      ? 'bg-primary-600 text-white'
                      : 'bg-white border border-gray-300 text-gray-700'
                  }`}
                >
                  Match Score
                </button>
                <button
                  onClick={() => setSortBy('date')}
                  className={`px-3 py-1 rounded-full text-sm ${
                    sortBy === 'date'
                      ? 'bg-primary-600 text-white'
                      : 'bg-white border border-gray-300 text-gray-700'
                  }`}
                >
                  Date Posted
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Job Grid */}
      {filteredJobs.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredJobs.map((job, index) => (
            <JobCard key={job.id || index} job={job} index={index} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <Briefcase className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900">No jobs found</h3>
          <p className="text-gray-600 mt-1">
            Try adjusting your search or filters
          </p>
        </div>
      )}
    </div>
  );
};