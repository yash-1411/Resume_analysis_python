
// src/components/cover-letter/ToneSelector.tsx
'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

interface ToneSelectorProps {
  selectedTone: string;
  onSelect: (tone: string) => void;
}

const tones = [
  {
    id: 'professional',
    label: 'Professional',
    description: 'Formal and business-appropriate',
    emoji: '👔',
  },
  {
    id: 'enthusiastic',
    label: 'Enthusiastic',
    description: 'Energetic and passionate',
    emoji: '🚀',
  },
  {
    id: 'conversational',
    label: 'Conversational',
    description: 'Friendly and approachable',
    emoji: '💬',
  },
  {
    id: 'formal',
    label: 'Formal',
    description: 'Traditional and conservative',
    emoji: '📜',
  },
];

export const ToneSelector: React.FC<ToneSelectorProps> = ({
  selectedTone,
  onSelect,
}) => {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-3">
        Writing Tone
      </label>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {tones.map((tone) => (
          <motion.button
            key={tone.id}
            onClick={() => onSelect(tone.id)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`relative p-4 rounded-lg border-2 text-left transition-all ${
              selectedTone === tone.id
                ? 'border-primary-600 bg-primary-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="text-2xl mb-2">{tone.emoji}</div>
            <p className="font-medium text-gray-900">{tone.label}</p>
            <p className="text-xs text-gray-500">{tone.description}</p>

            {selectedTone === tone.id && (
              <div className="absolute top-2 right-2 w-5 h-5 bg-primary-600 rounded-full flex items-center justify-center">
                <Check className="w-3 h-3 text-white" />
              </div>
            )}
          </motion.button>
        ))}
      </div>
    </div>
  );
};