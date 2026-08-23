import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DURATIONS, PATTERNS, type Duration, type Pattern } from '../patterns';

export type SessionScreen = 'home' | 'session' | 'done';
export type BreathSession = ReturnType<typeof useBreathSession>;

export function useBreathSession(defaultMinutes: Duration = 3) {
  const [screen, setScreen] = useState<SessionScreen>('home');
  const [patternId, setPatternId] = useState<Pattern['id']>('calm');
  const [minutes, setMinutes] = useState<Duration>(defaultMinutes);
  const [stepIdx, setStepIdx] = useState(0);
  const [countInStep, setCountInStep] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [paused, setPaused] = useState(false);
  const [cycle, setCycle] = useState(1);
  const [completed, setCompleted] = useState(0);
  const [lastCycles, setLastCycles] = useState(0);

  const pattern = useMemo(
    () => PATTERNS.find((p) => p.id === patternId) ?? PATTERNS[0],
    [patternId],
  );

  const stepIdxRef = useRef(stepIdx);
  stepIdxRef.current = stepIdx;

  const finish = useCallback(() => {
    setLastCycles(cycle);
    setCompleted((c) => c + 1);
    setScreen('done');
  }, [cycle]);

  const finishRef = useRef(finish);
  finishRef.current = finish;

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
    setScreen('session');
  }, []);

  const step = pattern.steps[stepIdx];
  const isInhale = step.phase === 'Inhale';
  const isHoldAfterInhale = step.phase === 'Hold' && stepIdx === 1;
  const secsLeft = Math.max(0, minutes * 60 - elapsed);
  const seconds = paused ? 0.4 : step.phase === 'Hold' ? 0.3 : step.seconds;
  const easing = isInhale
    ? 'cubic-bezier(.33,0,.2,1)'
    : step.phase === 'Hold'
      ? 'ease-out'
      : 'cubic-bezier(.5,0,.3,1)';

  return {
    screen, setScreen,
    pattern, patternId, setPatternId,
    minutes, setMinutes, durations: DURATIONS,
    cycle, completed, paused,
    /** cuenta descendente dentro de la fase */
    count: Math.max(1, step.seconds - countInStep),
    phaseLabel: paused ? 'Paused' : step.phase,
    /** 1 al inflar y en el hold posterior; 0.66 al exhalar */
    orbScale: isInhale || isHoldAfterInhale ? 1 : 0.66,
    orbTransition: `transform ${seconds}s ${easing}`,
    progress: Math.min(1, elapsed / Math.max(1, minutes * 60)),
    remaining: `${Math.floor(secsLeft / 60)}:${String(secsLeft % 60).padStart(2, '0')}`,
    doneMinutes: Math.max(1, Math.round(elapsed / 60)),
    breaths: Math.max(1, lastCycles),
    streak: 4 + completed,
    togglePause: () => setPaused((p) => !p),
    start,
    end: finish,
    goHome: () => setScreen('home'),
  };
}
