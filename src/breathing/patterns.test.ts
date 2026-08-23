import { describe, expect, it } from 'vitest';
import { clampMinutes, getPattern, orbScaleFor } from './patterns';

describe('breathing patterns', () => {
  it('clamps unknown durations to 3 minutes', () => {
    expect(clampMinutes('calm', 3)).toBe(3);
    expect(clampMinutes('calm', 7)).toBe(3);
    expect(clampMinutes('box', 10)).toBe(10);
  });

  it('falls back to Calm for an unknown id', () => {
    expect(getPattern('nope' as 'calm').id).toBe('calm');
  });

  it('expands the orb on inhale and contracts on exhale', () => {
    const unwind = getPattern('unwind');
    expect(orbScaleFor(unwind, 0)).toBe(1);
    expect(orbScaleFor(unwind, 2)).toBe(0.66);
  });
});
