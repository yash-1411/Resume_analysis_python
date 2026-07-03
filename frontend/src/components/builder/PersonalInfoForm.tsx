// src/components/builder/PersonalInfoForm.tsx
'use client';

import React from 'react';
import { useBuilderStore } from '@/store/builderStore';
import { Input, Textarea } from '@/components/ui/Input';
import { Mail, Phone, MapPin, Linkedin, Github, Globe } from 'lucide-react';

export const PersonalInfoForm: React.FC = () => {
  const { personalInfo, contact, setPersonalInfo, setContact } = useBuilderStore();

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-1">
          Personal Information
        </h3>
        <p className="text-sm text-gray-500">
          Let's start with your basic information
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <Input
          label="Full Name *"
          placeholder="John Doe"
          value={personalInfo.name}
          onChange={(e) => setPersonalInfo({ name: e.target.value })}
        />
        <Input
          label="Professional Title"
          placeholder="Senior Software Engineer"
          value={personalInfo.title}
          onChange={(e) => setPersonalInfo({ title: e.target.value })}
        />
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <Input
          label="Email *"
          type="email"
          placeholder="john@example.com"
          value={contact.email || ''}
          onChange={(e) => setContact({ email: e.target.value })}
          leftIcon={<Mail className="w-4 h-4 text-gray-400" />}
        />
        <Input
          label="Phone"
          placeholder="+91 9876543210"
          value={contact.phone || ''}
          onChange={(e) => setContact({ phone: e.target.value })}
          leftIcon={<Phone className="w-4 h-4 text-gray-400" />}
        />
      </div>

      <Input
        label="Location"
        placeholder="Bangalore, India"
        value={personalInfo.location}
        onChange={(e) => setPersonalInfo({ location: e.target.value })}
        leftIcon={<MapPin className="w-4 h-4 text-gray-400" />}
      />

      <div className="grid md:grid-cols-2 gap-4">
        <Input
          label="LinkedIn"
          placeholder="linkedin.com/in/johndoe"
          value={contact.linkedin || ''}
          onChange={(e) => setContact({ linkedin: e.target.value })}
          leftIcon={<Linkedin className="w-4 h-4 text-gray-400" />}
        />
        <Input
          label="GitHub"
          placeholder="github.com/johndoe"
          value={contact.github || ''}
          onChange={(e) => setContact({ github: e.target.value })}
          leftIcon={<Github className="w-4 h-4 text-gray-400" />}
        />
      </div>

      <Input
        label="Website/Portfolio"
        placeholder="johndoe.com"
        value={contact.website || ''}
        onChange={(e) => setContact({ website: e.target.value })}
        leftIcon={<Globe className="w-4 h-4 text-gray-400" />}
      />

      <Textarea
        label="Professional Summary"
        placeholder="Write a compelling 2-3 sentence summary about yourself..."
        value={personalInfo.summary}
        onChange={(e) => setPersonalInfo({ summary: e.target.value })}
        rows={4}
      />
    </div>
  );
};