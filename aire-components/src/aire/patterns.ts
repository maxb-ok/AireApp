export type Phase = 'Inhale' | 'Hold' | 'Exhale';
export type Step = { phase: Phase; seconds: number };

export type Pattern = {
  id: 'calm' | 'box' | 'unwind';
  name: string;
  description: string;
  rhythm: string;
  steps: Step[];
};

export const PATTERNS: Pattern[] = [
  {
    id: 'calm',
    name: 'Calm',
    description: 'Longer exhale, settles the nerves',
    rhythm: '4·6',
    steps: [{ phase: 'Inhale', seconds: 4 }, { phase: 'Exhale', seconds: 6 }],
  },
  {
    id: 'box',
    name: 'Box',
    description: 'Even counts, steadies focus',
    rhythm: '4·4·4·4',
    steps: [
      { phase: 'Inhale', seconds: 4 }, { phase: 'Hold', seconds: 4 },
      { phase: 'Exhale', seconds: 4 }, { phase: 'Hold', seconds: 4 },
    ],
  },
  {
    id: 'unwind',
    name: 'Unwind',
    description: 'For winding down before sleep',
    rhythm: '4·7·8',
    steps: [
      { phase: 'Inhale', seconds: 4 }, { phase: 'Hold', seconds: 7 },
      { phase: 'Exhale', seconds: 8 },
    ],
  },
];

export const DURATIONS = [1, 3, 5, 10] as const;
export type Duration = (typeof DURATIONS)[number];
