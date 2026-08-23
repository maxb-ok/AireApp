import type { Phase } from '../breathing/patterns';

let ctx: AudioContext | null = null;

function context(): AudioContext {
  if (!ctx) ctx = new AudioContext();
  return ctx;
}

type Cue = Phase | 'start' | 'done';

const TONE: Record<Phase, { freq: number; gain: number; ms: number }> = {
  Inhale: { freq: 412, gain: 0.011, ms: 140 },
  Sip: { freq: 440, gain: 0.01, ms: 120 },
  Hold: { freq: 296, gain: 0.008, ms: 160 },
  Exhale: { freq: 246, gain: 0.01, ms: 180 },
};

async function beep(freq: number, gain: number, duration: number, delay = 0, type: OscillatorType = 'sine'): Promise<void> {
  const audio = context();
  if (audio.state === 'suspended') await audio.resume();
  const osc = audio.createOscillator();
  const g = audio.createGain();
  const now = audio.currentTime + delay;
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, now);
  g.gain.exponentialRampToValueAtTime(gain, now + 0.018);
  g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(g);
  g.connect(audio.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export async function playCue(kind: Cue): Promise<void> {
  if (kind === 'start') {
    await beep(330, 0.018, 0.28, 0, 'sine');
    await beep(494, 0.022, 0.42, 0.16, 'sine');
    return;
  }
  if (kind === 'done') {
    await beep(392, 0.016, 0.28, 0, 'sine');
    await beep(262, 0.014, 0.55, 0.18, 'sine');
    return;
  }
  const tone = TONE[kind];
  await beep(tone.freq, tone.gain, tone.ms / 1000, 0, 'sine');
}
