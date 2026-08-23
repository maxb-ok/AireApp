const TRACKS = [
  { path: 'audio/birds.mp3', volumeIdle: 0.04, volumeSession: 0.12 },
  { path: 'audio/break.mp3', volumeIdle: 0.05, volumeSession: 0.15 },
] as const;

export type AmbientLevel = 'idle' | 'session';

const FADE_IDLE_MS = 5200;
const FADE_SESSION_MS = 2600;
const FADE_DOWN_MS = 1400;
const FADE_OUT_MS = 900;

let players: HTMLAudioElement[] | null = null;
let fadeToken = 0;
let raf = 0;
let level: AmbientLevel = 'idle';

function trackUrl(path: string): string {
  return chrome.runtime?.getURL ? chrome.runtime.getURL(path) : `/${path}`;
}

function ensure(): HTMLAudioElement[] {
  if (!players) {
    players = TRACKS.map((track) => {
      const audio = new Audio(trackUrl(track.path));
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = 0;
      return audio;
    });
  }
  return players;
}

function cancelFade(): void {
  fadeToken += 1;
  if (raf) cancelAnimationFrame(raf);
  raf = 0;
}

function volumesFor(next: AmbientLevel): number[] {
  return TRACKS.map((track) => (next === 'session' ? track.volumeSession : track.volumeIdle));
}

function fadeTo(targets: number[], ms: number, then?: () => void): void {
  const list = players;
  if (!list) return;
  cancelFade();
  const token = fadeToken;
  const starts = list.map((audio) => audio.volume);
  const t0 = performance.now();
  const step = (now: number) => {
    if (token !== fadeToken) return;
    const p = Math.min(1, (now - t0) / Math.max(1, ms));
    const eased = 1 - (1 - p) * (1 - p);
    list.forEach((audio, i) => {
      audio.volume = Math.max(0, starts[i] + (targets[i] - starts[i]) * eased);
    });
    if (p < 1) {
      raf = requestAnimationFrame(step);
      return;
    }
    then?.();
  };
  raf = requestAnimationFrame(step);
}

export async function startAmbient(next: AmbientLevel = 'idle'): Promise<void> {
  const list = ensure();
  const fromSilence = list.every((audio) => audio.paused || audio.volume < 0.012);
  level = next;
  if (fromSilence) list.forEach((audio) => (audio.volume = 0));
  await Promise.all(list.map((audio) => audio.play().catch(() => undefined)));
  fadeTo(volumesFor(next), fromSilence ? (next === 'session' ? FADE_SESSION_MS : FADE_IDLE_MS) : FADE_DOWN_MS);
}

export function setAmbientLevel(next: AmbientLevel): void {
  level = next;
  const list = players;
  if (!list || list.every((audio) => audio.paused)) {
    void startAmbient(next);
    return;
  }
  fadeTo(volumesFor(next), next === 'session' ? FADE_SESSION_MS : FADE_DOWN_MS);
}

export function pauseAmbient(): void {
  cancelFade();
  players?.forEach((audio) => audio.pause());
}

export function stopAmbient(): void {
  cancelFade();
  players?.forEach((audio) => {
    audio.pause();
    audio.currentTime = 0;
    audio.volume = 0;
  });
}

export function fadeStopAmbient(): void {
  const list = players;
  if (!list || list.every((audio) => audio.paused && audio.volume === 0)) {
    stopAmbient();
    return;
  }
  fadeTo(
    list.map(() => 0),
    FADE_OUT_MS,
    stopAmbient,
  );
}

export function currentAmbientLevel(): AmbientLevel {
  return level;
}
