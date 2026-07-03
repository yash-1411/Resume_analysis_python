// src/components/builder/ProjectsForm.tsx
'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, ChevronDown, ChevronUp, X, Link as LinkIcon } from 'lucide-react';
import { useBuilderStore } from '@/store/builderStore';
import { Input, Textarea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Project } from '@/types';

export const ProjectsForm: React.FC = () => {
  const { projects, addProject, removeProject } = useBuilderStore();
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [techInput, setTechInput] = useState<Record<number, string>>({});

  const handleAddProject = () => {
    const newProject: Project = {
      name: '',
      description: '',
      url: '',
      technologies: [],
    };
    addProject(newProject);
    setExpandedIndex(projects.length);
  };

  const updateProject = (index: number, updates: Partial<Project>) => {
    // We'll need to implement this in the store
    // For now, using a workaround
    const updatedProjects = projects.map((p, i) =>
      i === index ? { ...p, ...updates } : p
    );
    // This would ideally be a store method
  };

  const handleAddTech = (index: number) => {
    const tech = techInput[index]?.trim();
    if (!tech) return;

    const project = projects[index];
    const currentTech = project.technologies || [];
    if (!currentTech.includes(tech)) {
      updateProject(index, { technologies: [...currentTech, tech] });
    }
    setTechInput({ ...techInput, [index]: '' });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-1">Projects</h3>
          <p className="text-sm text-gray-500">
            Showcase your personal or professional projects
          </p>
        </div>
        <Button
          onClick={handleAddProject}
          size="sm"
          leftIcon={<Plus className="w-4 h-4" />}
        >
          Add Project
        </Button>
      </div>

      <AnimatePresence>
        {projects.map((project, index) => (
          <motion.div
            key={project.id || index}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <Card className="border border-gray-200">
              <button
                onClick={() =>
                  setExpandedIndex(expandedIndex === index ? null : index)
                }
                className="w-full flex items-center justify-between p-4"
              >
                <div className="text-left">
                  <p className="font-medium text-gray-900">
                    {project.name || 'New Project'}
                  </p>
                  <p className="text-sm text-gray-500 truncate max-w-md">
                    {project.description || 'Add project description'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeProject(index);
                    }}
                    className="p-1 hover:bg-red-50 rounded text-red-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  {expandedIndex === index ? (
                    <ChevronUp className="w-5 h-5 text-gray-400" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-400" />
                  )}
                </div>
              </button>

              <AnimatePresence>
                {expandedIndex === index && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 pb-4 space-y-4 border-t border-gray-100 pt-4">
                      <Input
                        label="Project Name *"
                        placeholder="E-commerce Platform"
                        value={project.name}
                        onChange={(e) =>
                          updateProject(index, { name: e.target.value })
                        }
                      />

                      <Textarea
                        label="Description"
                        placeholder="Describe your project, its features, and your role..."
                        value={project.description}
                        onChange={(e) =>
                          updateProject(index, { description: e.target.value })
                        }
                        rows={3}
                      />

                      <Input
                        label="Project URL"
                        placeholder="https://github.com/username/project"
                        value={project.url || ''}
                        onChange={(e) =>
                          updateProject(index, { url: e.target.value })
                        }
                        leftIcon={<LinkIcon className="w-4 h-4 text-gray-400" />}
                      />

                      {/* Technologies */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Technologies Used
                        </label>
                        {project.technologies && project.technologies.length > 0 && (
                          <div className="flex flex-wrap gap-2 mb-2">
                            {project.technologies.map((tech, techIndex) => (
                              <Badge key={techIndex} variant="info">
                                {tech}
                                <button
                                  onClick={() => {
                                    const newTech = project.technologies?.filter(
                                      (_, i) => i !== techIndex
                                    );
                                    updateProject(index, { technologies: newTech });
                                  }}
                                  className="ml-1"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </Badge>
                            ))}
                          </div>
                        )}
                        <div className="flex gap-2">
                          <Input
                            placeholder="Add technology..."
                            value={techInput[index] || ''}
                            onChange={(e) =>
                              setTechInput({ ...techInput, [index]: e.target.value })
                            }
                            onKeyPress={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleAddTech(index);
                              }
                            }}
                          />
                          <Button
                            onClick={() => handleAddTech(index)}
                            size="sm"
                            leftIcon={<Plus className="w-4 h-4" />}
                          >
                            Add
                          </Button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </Card>
          </motion.div>
        ))}
      </AnimatePresence>

      {projects.length === 0 && (
        <div className="text-center py-8 bg-gray-50 rounded-lg">
          <p className="text-gray-500 mb-4">No projects added yet</p>
          <Button onClick={handleAddProject} leftIcon={<Plus className="w-4 h-4" />}>
            Add Your First Project
          </Button>
        </div>
      )}
    </div>
  );
};