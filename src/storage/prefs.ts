import { clampMinutes, type PatternId } from '../breathing/patterns';
import { detectLocale, type Locale } from '../i18n';

export type Prefs = {
  locale: Locale;
  patternId: PatternId;
  minutes: number;
  sound: boolean;
  reminder: boolean;
  streak: number;
  lastSessionDate: string | null;
  name: string | null;
  onboarded: boolean;
};

const KEYS = [
  'locale',
  'patternId',
  'minutes',
  'sound',
  'reminder',
  'streak',
  'lastSessionDate',
  'soundIsAmbient',
  'name',
  'onboarded',
] as const;

const DEFAULTS: Prefs = {
  locale: 'en',
  patternId: 'calm',
  minutes: 3,
  sound: true,
  reminder: true,
  streak: 0,
  lastSessionDate: null,
  name: null,
  onboarded: false,
};

function todayStamp(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

function yesterdayStamp(date = new Date()): string {
  const d = new Date(date);
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

function storageGet(keys: string[]): Promise<Record<string, unknown>> {
  if (globalThis.chrome?.storage?.local) {
    return chrome.storage.local.get(keys);
  }
  const out: Record<string, unknown> = {};
  for (const key of keys) {
    const raw = localStorage.getItem(`aire.${key}`);
    if (raw != null) out[key] = JSON.parse(raw);
  }
  return Promise.resolve(out);
}

function storageSet(obj: Record<string, unknown>): Promise<void> {
  if (globalThis.chrome?.storage?.local) {
    return chrome.storage.local.set(obj);
  }
  for (const [key, value] of Object.entries(obj)) {
    localStorage.setItem(`aire.${key}`, JSON.stringify(value));
  }
  return Promise.resolve();
}

function parsePrefs(raw: Record<string, unknown>): Prefs {
  const locale: Locale = raw.locale === 'es' || raw.locale === 'en' ? raw.locale : detectLocale();
  const patternId: PatternId =
    raw.patternId === 'calm' || raw.patternId === 'box' || raw.patternId === 'unwind'
      ? raw.patternId
      : DEFAULTS.patternId;
  const minutes = clampMinutes(patternId, typeof raw.minutes === 'number' ? raw.minutes : DEFAULTS.minutes);
  const name = typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim().slice(0, 24) : null;
  return {
    locale,
    patternId,
    minutes,
    sound: raw.soundIsAmbient === true && typeof raw.sound === 'boolean' ? raw.sound : DEFAULTS.sound,
    reminder: typeof raw.reminder === 'boolean' ? raw.reminder : DEFAULTS.reminder,
    streak: typeof raw.streak === 'number' ? raw.streak : 0,
    lastSessionDate: typeof raw.lastSessionDate === 'string' ? raw.lastSessionDate : null,
    name,
    onboarded: raw.onboarded === true || Boolean(name),
  };
}

export async function loadPrefs(): Promise<Prefs> {
  const raw = await storageGet([...KEYS]);
  if (!raw.locale) {
    return { ...DEFAULTS, locale: detectLocale() };
  }
  return parsePrefs(raw);
}

export async function savePrefs(patch: Partial<Prefs>): Promise<void> {
  const payload: Record<string, unknown> = { ...patch };
  if (patch.name === null) payload.name = '';
  if (patch.sound !== undefined) payload.soundIsAmbient = true;
  await storageSet(payload);
}

export function nextStreak(prefs: Prefs, now = new Date()): { streak: number; lastSessionDate: string } {
  const today = todayStamp(now);
  if (prefs.lastSessionDate === today) {
    return { streak: Math.max(1, prefs.streak), lastSessionDate: today };
  }
  if (prefs.lastSessionDate === yesterdayStamp(now)) {
    return { streak: prefs.streak + 1, lastSessionDate: today };
  }
  return { streak: 1, lastSessionDate: today };
}
