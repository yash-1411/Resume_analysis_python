// src/app/jobs/page.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, MapPin, Briefcase, Filter } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Spinner } from '@/components/ui/Spinner';
import { JobList } from '@/components/jobs/JobList';
import { jobService } from '@/services/jobService';
import { useResumeStore } from '@/store/resumeStore';
import { Job } from '@/types';
import toast from 'react-hot-toast';

export default function JobsPage() {
  const { parsedResume, matchingJobs } = useResumeStore();
  const [jobs, setJobs] = useState<Job[]>(matchingJobs || []);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [location, setLocation] = useState('India');
  const [skills, setSkills] = useState<string[]>([]);

  useEffect(() => {
    // Extract skills from parsed resume
    if (parsedResume?.skills) {
      const allSkills: string[] = [];
      Object.values(parsedResume.skills).forEach((skillList) => {
        if (skillList) allSkills.push(...skillList);
      });
      setSkills(allSkills.slice(0, 10));
    }
  }, [parsedResume]);

  const handleSearch = async () => {
    if (skills.length === 0 && !searchQuery) {
      toast.error('Please enter skills or search query');
      return;
    }

    setLoading(true);
    try {
      const searchSkills = searchQuery 
        ? searchQuery.split(',').map(s => s.trim())
        : skills;

      const result = await jobService.searchJobs(
        searchSkills,
        undefined,
        location
      );
      setJobs(result.jobs);
    } catch (error) {
      console.error('Search error:', error);
      toast.error('Failed to search jobs');
    } finally {
      setLoading(false);
    }
  };

  const handleMatchWithResume = async () => {
    if (!parsedResume) {
      toast.error('Please analyze your resume first');
      return;
    }

    setLoading(true);
    try {
      const result = await jobService.matchJobs(parsedResume, location);
      setJobs(result.matched_jobs);
      toast.success(`Found ${result.matched_jobs.length} matching jobs`);
    } catch (error) {
      console.error('Match error:', error);
      toast.error('Failed to match jobs');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="section bg-gray-50 min-h-screen">
      <div className="container">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
            Job Search
          </h1>
          <p className="text-gray-600">
            Find jobs matching your skills from LinkedIn and Naukri
          </p>
        </div>

        {/* Search Section */}
        <Card className="mb-8">
          <div className="space-y-4">
            <div className="grid md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <Input
                  placeholder="Search by skills (e.g., Python, React, AWS)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  leftIcon={<Search className="w-4 h-4 text-gray-400" />}
                />
              </div>
              <Input
                placeholder="Location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                leftIcon={<MapPin className="w-4 h-4 text-gray-400" />}
              />
            </div>

            {/* Quick Skills */}
            {skills.length > 0 && (
              <div>
                <p className="text-sm text-gray-500 mb-2">Your Skills:</p>
                <div className="flex flex-wrap gap-2">
                  {skills.map((skill, index) => (
                    <Badge key={index} variant="info">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-3">
              <Button
                onClick={handleSearch}
                isLoading={loading}
                leftIcon={<Search className="w-4 h-4" />}
              >
                Search Jobs
              </Button>
              {parsedResume && (
                <Button
                  variant="outline"
                  onClick={handleMatchWithResume}
                  isLoading={loading}
                  leftIcon={<Briefcase className="w-4 h-4" />}
                >
                  Match with My Resume
                </Button>
              )}
            </div>
          </div>
        </Card>

        {/* Results */}
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="text-center">
              <Spinner size="lg" />
              <p className="mt-4 text-gray-600">Searching jobs...</p>
            </div>
          </div>
        ) : jobs.length > 0 ? (
          <JobList jobs={jobs} />
        ) : (
          <Card className="text-center py-12">
            <Briefcase className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No Jobs Found
            </h3>
            <p className="text-gray-600 mb-4">
              {parsedResume
                ? 'Try searching with different skills or click "Match with My Resume"'
                : 'Analyze your resume first to get personalized job recommendations'}
            </p>
            {!parsedResume && (
              <Button href="/analyze" as="a">
                Analyze Resume
              </Button>
            )}
          </Card>
        )}
      </div>
    </div>
  );
}