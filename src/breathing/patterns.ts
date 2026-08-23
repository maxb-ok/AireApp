export type Phase = 'Inhale' | 'Hold' | 'Exhale' | 'Sip';
export type Step = { phase: Phase; seconds: number };

export type PatternId = 'calm' | 'box' | 'unwind';

export type Pattern = {
  id: PatternId;
  rhythm: string;
  steps: Step[];
};

export const PATTERNS: Pattern[] = [
  {
    id: 'calm',
    rhythm: '4·6',
    steps: [
      { phase: 'Inhale', seconds: 4 },
      { phase: 'Exhale', seconds: 6 },
    ],
  },
  {
    id: 'box',
    rhythm: '4·4·4·4',
    steps: [
      { phase: 'Inhale', seconds: 4 },
      { phase: 'Hold', seconds: 4 },
      { phase: 'Exhale', seconds: 4 },
      { phase: 'Hold', seconds: 4 },
    ],
  },
  {
    id: 'unwind',
    rhythm: '4·7·8',
    steps: [
      { phase: 'Inhale', seconds: 4 },
      { phase: 'Hold', seconds: 7 },
      { phase: 'Exhale', seconds: 8 },
    ],
  },
];

export const DURATIONS = [1, 3, 5, 10] as const;
export type Duration = (typeof DURATIONS)[number];

export function durationsFor(_id: PatternId): readonly number[] {
  return DURATIONS;
}

export function defaultMinutesFor(_id: PatternId): number {
  return 3;
}

export function clampMinutes(id: PatternId, minutes: number): number {
  const allowed = durationsFor(id);
  return allowed.includes(minutes) ? minutes : defaultMinutesFor(id);
}

export function getPattern(id: PatternId): Pattern {
  return PATTERNS.find((p) => p.id === id) ?? PATTERNS[0];
}

export function orbScaleFor(pattern: Pattern, stepIdx: number): number {
  const step = pattern.steps[stepIdx];
  if (step.phase === 'Inhale') return 1;
  if (step.phase === 'Hold') {
    const prev = pattern.steps[(stepIdx - 1 + pattern.steps.length) % pattern.steps.length];
    return prev.phase === 'Inhale' ? 1 : 0.66;
  }
  return 0.66;
}

export function orbTransitionFor(phase: Phase, seconds: number, paused: boolean): string {
  if (paused) return 'transform 0.45s ease';
  if (phase === 'Hold') return 'transform 0.5s ease';
  const ease = 'cubic-bezier(0.45, 0.05, 0.2, 1)';
  return `transform ${seconds}s ${ease}`;
}
