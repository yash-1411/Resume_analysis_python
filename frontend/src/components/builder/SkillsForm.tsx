// src/components/builder/SkillsForm.tsx
'use client';

import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { useBuilderStore } from '@/store/builderStore';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

const skillCategories = [
  { id: 'programming_languages', label: 'Programming Languages', placeholder: 'e.g., Python, JavaScript, Java' },
  { id: 'web_technologies', label: 'Web Technologies', placeholder: 'e.g., React, Node.js, Django' },
  { id: 'databases', label: 'Databases', placeholder: 'e.g., PostgreSQL, MongoDB, Redis' },
  { id: 'cloud_platforms', label: 'Cloud & DevOps', placeholder: 'e.g., AWS, Docker, Kubernetes' },
  { id: 'tools', label: 'Tools & Software', placeholder: 'e.g., Git, VS Code, Jira' },
  { id: 'soft_skills', label: 'Soft Skills', placeholder: 'e.g., Leadership, Communication' },
];

export const SkillsForm: React.FC = () => {
  const { skills, setSkills } = useBuilderStore();
  const [inputValues, setInputValues] = useState<Record<string, string>>({});

  const handleAddSkill = (categoryId: string) => {
    const value = inputValues[categoryId]?.trim();
    if (!value) return;

    const currentSkills = skills[categoryId] || [];
    if (!currentSkills.includes(value)) {
      setSkills({
        ...skills,
        [categoryId]: [...currentSkills, value],
      });
    }
    setInputValues({ ...inputValues, [categoryId]: '' });
  };

  const handleRemoveSkill = (categoryId: string, skill: string) => {
    const currentSkills = skills[categoryId] || [];
    setSkills({
      ...skills,
      [categoryId]: currentSkills.filter((s) => s !== skill),
    });
  };

  const handleKeyPress = (e: React.KeyboardEvent, categoryId: string) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddSkill(categoryId);
    }
  };

  // Suggested skills for quick add
  const suggestedSkills: Record<string, string[]> = {
    programming_languages: ['Python', 'JavaScript', 'TypeScript', 'Java', 'C++', 'Go', 'Rust'],
    web_technologies: ['React', 'Next.js', 'Vue.js', 'Node.js', 'Express', 'Django', 'FastAPI'],
    databases: ['PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Elasticsearch'],
    cloud_platforms: ['AWS', 'GCP', 'Azure', 'Docker', 'Kubernetes', 'Terraform'],
    tools: ['Git', 'GitHub', 'VS Code', 'Jira', 'Figma', 'Postman'],
    soft_skills: ['Leadership', 'Communication', 'Problem Solving', 'Teamwork', 'Agile'],
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-1">Skills</h3>
        <p className="text-sm text-gray-500">
          Add your technical and soft skills
        </p>
      </div>

      {skillCategories.map((category) => {
        const categorySkills = skills[category.id] || [];
        const suggestions = suggestedSkills[category.id] || [];
        const availableSuggestions = suggestions.filter(
          (s) => !categorySkills.includes(s)
        );

        return (
          <div key={category.id} className="space-y-3">
            <label className="block text-sm font-medium text-gray-700">
              {category.label}
            </label>

            {/* Current Skills */}
            {categorySkills.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {categorySkills.map((skill) => (
                  <Badge
                    key={skill}
                    variant="info"
                    className="flex items-center gap-1"
                  >
                    {skill}
                    <button
                      onClick={() => handleRemoveSkill(category.id, skill)}
                      className="ml-1 hover:text-red-600"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}

            {/* Input */}
            <div className="flex gap-2">
              <Input
                placeholder={category.placeholder}
                value={inputValues[category.id] || ''}
                onChange={(e) =>
                  setInputValues({ ...inputValues, [category.id]: e.target.value })
                }
                onKeyPress={(e) => handleKeyPress(e, category.id)}
                className="flex-1"
              />
              <Button
                onClick={() => handleAddSkill(category.id)}
                size="sm"
                leftIcon={<Plus className="w-4 h-4" />}
              >
                Add
              </Button>
            </div>

            {/* Suggestions */}
            {availableSuggestions.length > 0 && (
              <div className="flex flex-wrap gap-2">
                <span className="text-xs text-gray-500">Quick add:</span>
                {availableSuggestions.slice(0, 5).map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => {
                      setSkills({
                        ...skills,
                        [category.id]: [...categorySkills, suggestion],
                      });
                    }}
                    className="text-xs px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded-full text-gray-600 transition-colors"
                  >
                    + {suggestion}
                  </button>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};