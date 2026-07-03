// src/store/builderStore.ts
import { create } from 'zustand';
import { Experience, Education, Project, Skills, ContactInfo } from '@/types';

interface BuilderState {
  // Resume data
  personalInfo: {
    name: string;
    title: string;
    location: string;
    summary: string;
  };
  contact: ContactInfo;
  experience: Experience[];
  education: Education[];
  skills: Skills;
  projects: Project[];
  certifications: string[];
  languages: string[];
  
  // Template
  selectedTemplate: string;
  
  // Actions
  setPersonalInfo: (info: Partial<BuilderState['personalInfo']>) => void;
  setContact: (contact: Partial<ContactInfo>) => void;
  addExperience: (exp: Experience) => void;
  updateExperience: (index: number, exp: Experience) => void;
  removeExperience: (index: number) => void;
  addEducation: (edu: Education) => void;
  updateEducation: (index: number, edu: Education) => void;
  removeEducation: (index: number) => void;
  setSkills: (skills: Skills) => void;
  addProject: (project: Project) => void;
  removeProject: (index: number) => void;
  setCertifications: (certs: string[]) => void;
  setLanguages: (langs: string[]) => void;
  setTemplate: (template: string) => void;
  importFromParsed: (parsed: any) => void;
  resetBuilder: () => void;
  getResumeData: () => any;
}

const initialState = {
  personalInfo: {
    name: '',
    title: '',
    location: '',
    summary: '',
  },
  contact: {},
  experience: [],
  education: [],
  skills: {},
  projects: [],
  certifications: [],
  languages: [],
  selectedTemplate: 'modern',
};

export const useBuilderStore = create<BuilderState>((set, get) => ({
  ...initialState,

  setPersonalInfo: (info) =>
    set((state) => ({
      personalInfo: { ...state.personalInfo, ...info },
    })),

  setContact: (contact) =>
    set((state) => ({
      contact: { ...state.contact, ...contact },
    })),

  addExperience: (exp) =>
    set((state) => ({
      experience: [...state.experience, { ...exp, id: Date.now().toString() }],
    })),

  updateExperience: (index, exp) =>
    set((state) => ({
      experience: state.experience.map((e, i) => (i === index ? exp : e)),
    })),

  removeExperience: (index) =>
    set((state) => ({
      experience: state.experience.filter((_, i) => i !== index),
    })),

  addEducation: (edu) =>
    set((state) => ({
      education: [...state.education, { ...edu, id: Date.now().toString() }],
    })),

  updateEducation: (index, edu) =>
    set((state) => ({
      education: state.education.map((e, i) => (i === index ? edu : e)),
    })),

  removeEducation: (index) =>
    set((state) => ({
      education: state.education.filter((_, i) => i !== index),
    })),

  setSkills: (skills) => set({ skills }),

  addProject: (project) =>
    set((state) => ({
      projects: [...state.projects, { ...project, id: Date.now().toString() }],
    })),

  removeProject: (index) =>
    set((state) => ({
      projects: state.projects.filter((_, i) => i !== index),
    })),

  setCertifications: (certifications) => set({ certifications }),
  setLanguages: (languages) => set({ languages }),
  setTemplate: (selectedTemplate) => set({ selectedTemplate }),

  importFromParsed: (parsed) =>
    set({
      personalInfo: {
        name: parsed.name || '',
        title: parsed.experience?.[0]?.title || '',
        location: '',
        summary: parsed.summary || '',
      },
      contact: parsed.contact || {},
      experience: parsed.experience || [],
      education: parsed.education || [],
      skills: parsed.skills || {},
      projects: parsed.projects || [],
      certifications: parsed.certifications || [],
    }),

  resetBuilder: () => set(initialState),

  getResumeData: () => {
    const state = get();
    return {
      name: state.personalInfo.name,
      title: state.personalInfo.title,
      location: state.personalInfo.location,
      summary: state.personalInfo.summary,
      contact: state.contact,
      experience: state.experience,
      education: state.education,
      skills: state.skills,
      projects: state.projects,
      certifications: state.certifications,
      languages: state.languages,
    };
  },
}));