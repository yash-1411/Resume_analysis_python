// src/components/builder/AdditionalForm.tsx
'use client';

import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { useBuilderStore } from '@/store/builderStore';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

export const AdditionalForm: React.FC = () => {
  const {
    certifications,
    languages,
    setCertifications,
    setLanguages,
  } = useBuilderStore();

  const [certInput, setCertInput] = useState('');
  const [langInput, setLangInput] = useState('');

  const handleAddCertification = () => {
    if (certInput.trim() && !certifications.includes(certInput.trim())) {
      setCertifications([...certifications, certInput.trim()]);
      setCertInput('');
    }
  };

  const handleRemoveCertification = (cert: string) => {
    setCertifications(certifications.filter((c) => c !== cert));
  };

  const handleAddLanguage = () => {
    if (langInput.trim() && !languages.includes(langInput.trim())) {
      setLanguages([...languages, langInput.trim()]);
      setLangInput('');
    }
  };

  const handleRemoveLanguage = (lang: string) => {
    setLanguages(languages.filter((l) => l !== lang));
  };

  const suggestedCerts = [
    'AWS Certified Solutions Architect',
    'Google Cloud Professional',
    'Certified Kubernetes Administrator',
    'PMP Certification',
    'Scrum Master Certified',
  ];

  const suggestedLangs = [
    'English (Fluent)',
    'Hindi (Native)',
    'Kannada (Native)',
    'Tamil (Conversational)',
    'Telugu (Basic)',
  ];

  return (
    <div className="space-y-8">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-1">
          Additional Information
        </h3>
        <p className="text-sm text-gray-500">
          Add certifications and languages to stand out
        </p>
      </div>

      {/* Certifications */}
      <div className="space-y-3">
        <label className="block text-sm font-medium text-gray-700">
          Certifications
        </label>

        {certifications.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {certifications.map((cert) => (
              <Badge key={cert} variant="success" className="flex items-center gap-1">
                {cert}
                <button onClick={() => handleRemoveCertification(cert)}>
                  <X className="w-3 h-3" />
                </button>
              </Badge>
            ))}
          </div>
        )}

        <div className="flex gap-2">
          <Input
            placeholder="e.g., AWS Solutions Architect"
            value={certInput}
            onChange={(e) => setCertInput(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddCertification();
              }
            }}
            className="flex-1"
          />
          <Button
            onClick={handleAddCertification}
            size="sm"
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Add
          </Button>
        </div>

        <div className="flex flex-wrap gap-2">
          <span className="text-xs text-gray-500">Suggestions:</span>
          {suggestedCerts
            .filter((c) => !certifications.includes(c))
            .slice(0, 3)
            .map((cert) => (
              <button
                key={cert}
                onClick={() => setCertifications([...certifications, cert])}
                className="text-xs px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded-full text-gray-600"
              >
                + {cert}
              </button>
            ))}
        </div>
      </div>

      {/* Languages */}
      <div className="space-y-3">
        <label className="block text-sm font-medium text-gray-700">
          Languages
        </label>

        {languages.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {languages.map((lang) => (
              <Badge key={lang} variant="info" className="flex items-center gap-1">
                {lang}
                <button onClick={() => handleRemoveLanguage(lang)}>
                  <X className="w-3 h-3" />
                </button>
              </Badge>
            ))}
          </div>
        )}

        <div className="flex gap-2">
          <Input
            placeholder="e.g., English (Fluent)"
            value={langInput}
            onChange={(e) => setLangInput(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddLanguage();
              }
            }}
            className="flex-1"
          />
          <Button
            onClick={handleAddLanguage}
            size="sm"
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Add
          </Button>
        </div>

        <div className="flex flex-wrap gap-2">
          <span className="text-xs text-gray-500">Suggestions:</span>
          {suggestedLangs
            .filter((l) => !languages.includes(l))
            .slice(0, 3)
            .map((lang) => (
              <button
                key={lang}
                onClick={() => setLanguages([...languages, lang])}
                className="text-xs px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded-full text-gray-600"
              >
                + {lang}
              </button>
            ))}
        </div>
      </div>
    </div>
  );
};