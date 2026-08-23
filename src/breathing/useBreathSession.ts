import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  clampMinutes,
  DURATIONS,
  getPattern,
  orbScaleFor,
  orbTransitionFor,
  type PatternId,
} from './patterns';

export type SessionScreen = 'home' | 'prep' | 'session' | 'ending' | 'done';

const PREP_SECONDS = 3;
const ENDING_MS = 1100;

export function useBreathSession(initial: { patternId: PatternId; minutes: number }) {
  const [screen, setScreen] = useState<SessionScreen>('home');
  const [patternId, setPatternIdState] = useState<PatternId>(initial.patternId);
  const [minutes, setMinutesState] = useState(clampMinutes(initial.patternId, initial.minutes));
  const [stepIdx, setStepIdx] = useState(0);
  const [countInStep, setCountInStep] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [paused, setPaused] = useState(false);
  const [cycle, setCycle] = useState(1);
  const [lastCycles, setLastCycles] = useState(0);
  const [phaseTick, setPhaseTick] = useState(0);
  const [prepLeft, setPrepLeft] = useState(PREP_SECONDS);

  const pattern = useMemo(() => getPattern(patternId), [patternId]);

  const stepIdxRef = useRef(stepIdx);
  stepIdxRef.current = stepIdx;

  const finish = useCallback(() => {
    setLastCycles(cycle);
    setScreen('ending');
  }, [cycle]);

  const finishRef = useRef(finish);
  finishRef.current = finish;

  useEffect(() => {
    if (screen !== 'prep' || paused) return;
    const id = window.setInterval(() => {
      setPrepLeft((prev) => prev - 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [screen, paused]);

  useEffect(() => {
    if (screen !== 'prep' || prepLeft > 0) return;
    setStepIdx(0);
    stepIdxRef.current = 0;
    setCountInStep(0);
    setElapsed(0);
    setCycle(1);
    setPhaseTick((n) => n + 1);
    setScreen('session');
  }, [prepLeft, screen]);

  useEffect(() => {
    if (screen !== 'ending') return;
    const id = window.setTimeout(() => setScreen('done'), ENDING_MS);
    return () => window.clearTimeout(id);
  }, [screen]);

  useEffect(() => {
    if (screen !== 'session' || paused) return;
    const id = window.setInterval(() => {
      setElapsed((prev) => {
        const next = prev + 1;
        if (next >= minutes * 60) {
          finishRef.current();
          return next;
        }
        setCountInStep((c) => {
          const step = pattern.steps[stepIdxRef.current];
          if (c + 1 >= step.seconds) {
            const nextIdx = (stepIdxRef.current + 1) % pattern.steps.length;
            stepIdxRef.current = nextIdx;
            setStepIdx(nextIdx);
            setPhaseTick((n) => n + 1);
            if (nextIdx === 0) setCycle((n) => n + 1);
            return 0;
          }
          return c + 1;
        });
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [screen, paused, minutes, pattern]);

  const start = useCallback(() => {
    setStepIdx(0);
    stepIdxRef.current = 0;
    setCountInStep(0);
    setElapsed(0);
    setCycle(1);
    setPaused(false);
    setPrepLeft(PREP_SECONDS);
    setScreen('prep');
  }, []);

  const setPatternId = useCallback((id: PatternId) => {
    setPatternIdState(id);
    setMinutesState((m) => clampMinutes(id, m));
  }, []);

  const setMinutes = useCallback(
    (m: number) => {
      setMinutesState(clampMinutes(patternId, m));
    },
    [patternId],
  );

  const step = pattern.steps[stepIdx];
  const secsLeft = Math.max(0, minutes * 60 - elapsed);
  const inBreath = screen === 'session';

  return {
    screen,
    pattern,
    patternId,
    setPatternId,
    minutes,
    setMinutes,
    durations: DURATIONS,
    cycle,
    paused,
    phaseTick,
    prepLeft,
    count: screen === 'prep' ? Math.max(1, prepLeft) : Math.max(1, step.seconds - countInStep),
    phase: paused || !inBreath ? null : step.phase,
    orbScale: screen === 'prep' ? 0.78 : orbScaleFor(pattern, stepIdx),
    orbTransition: screen === 'prep' ? 'transform 0.8s ease-out' : orbTransitionFor(step.phase, step.seconds, paused),
    progress: inBreath ? Math.min(1, elapsed / Math.max(1, minutes * 60)) : 0,
    remaining: `${Math.floor(secsLeft / 60)}:${String(secsLeft % 60).padStart(2, '0')}`,
    doneMinutes: elapsed <= 0 ? 1 : Math.max(1, Math.round(elapsed / 60) || 1),
    breaths: Math.max(1, lastCycles),
    elapsed,
    start,
    togglePause: () => setPaused((p) => !p),
    end: finish,
    goHome: () => setScreen('home'),
  };
}

export type BreathSession = ReturnType<typeof useBreathSession>;
