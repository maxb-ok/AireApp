import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { playCue } from '../sound/cues';
import { fadeStopAmbient, pauseAmbient, setAmbientLevel, startAmbient, stopAmbient } from '../sound/ambient';
import { dictionaries, pickPhraseIndex, type Locale } from '../i18n';
import { PATTERNS, clampMinutes, type PatternId } from '../breathing/patterns';
import { useBreathSession } from '../breathing/useBreathSession';
import { nextStreak, type Prefs } from '../storage/prefs';

const ACCENT = '#D9B08C';

export type PreviewShot = 'home' | 'options' | 'session' | 'onboard' | 'patterns';

function forestUrl(): string {
  return chrome.runtime?.getURL ? chrome.runtime.getURL('forest.png') : '/forest.png';
}

function logoUrl(): string {
  return chrome.runtime?.getURL ? chrome.runtime.getURL('icons/aire-mark-white.svg') : '/icons/aire-mark-white.svg';
}

function syncReminder(on: boolean): void {
  void chrome.runtime?.sendMessage?.({ type: 'AIRE_REMINDER', on });
}

function phaseLabel(
  screen: ReturnType<typeof useBreathSession>['screen'],
  paused: boolean,
  phase: ReturnType<typeof useBreathSession>['phase'],
  t: (typeof dictionaries)['en'],
): string {
  if (screen === 'prep') return t.getReady;
  if (screen === 'ending') return t.sessionComplete;
  if (paused) return t.paused;
  return t.phases[phase ?? 'Inhale'];
}

function PhaseCrossfade({ text }: { text: string }) {
  const [incoming, setIncoming] = useState(text);
  const [outgoing, setOutgoing] = useState<string | null>(null);
  const shownRef = useRef(text);

  useEffect(() => {
    if (text === shownRef.current) return;
    setOutgoing(shownRef.current);
    setIncoming(text);
    shownRef.current = text;
    const id = window.setTimeout(() => setOutgoing(null), 720);
    return () => window.clearTimeout(id);
  }, [text]);

  return (
    <span className="aire-phase-slot">
      {outgoing && (
        <span className="aire-phase out" aria-hidden>
          {outgoing}
        </span>
      )}
      <span key={incoming} className={`aire-phase${outgoing ? ' in' : ''}`}>
        {incoming}
      </span>
    </span>
  );
}

export function OverlayApp({
  prefs,
  onPrefs,
  onClose,
  fallback,
  previewShot,
}: {
  prefs: Prefs;
  onPrefs: (patch: Partial<Prefs>) => void;
  onClose: () => void;
  fallback?: boolean;
  previewShot?: PreviewShot;
}) {
  const t = dictionaries[prefs.locale];
  const session = useBreathSession({ patternId: prefs.patternId, minutes: prefs.minutes });
  const counted = useRef(false);
  const skipPhaseCue = useRef(true);
  const [optionsOpen, setOptionsOpen] = useState(previewShot === 'options');
  const [draftName, setDraftName] = useState(prefs.name ?? '');
  const phraseIndex = useMemo(
    () => (previewShot ? 0 : pickPhraseIndex(prefs.locale)),
    [previewShot, prefs.locale],
  );
  const phrase = t.phrases[phraseIndex % t.phrases.length];
  const named = Boolean(prefs.name);
  const ready = named || prefs.onboarded;
  const hello = named ? t.helloLine(prefs.name ?? '') : '';

  useEffect(() => {
    if (optionsOpen) setDraftName(prefs.name ?? '');
  }, [optionsOpen, prefs.name]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      if (optionsOpen) {
        setOptionsOpen(false);
        return;
      }
      onClose();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose, optionsOpen]);

  useEffect(() => {
    const hush = session.screen === 'prep' || session.screen === 'session' || session.screen === 'ending';
    const ms = session.screen === 'prep' ? 3000 : hush ? 280 : 700;
    window.__AIRE__?.setVeil(hush, ms);
  }, [session.screen]);

  useEffect(() => () => window.__AIRE__?.setVeil(false, 400), []);

  useEffect(() => {
    if (!prefs.sound) {
      stopAmbient();
      return;
    }
    const live = session.screen === 'prep' || session.screen === 'session';
    if (live && session.paused) {
      pauseAmbient();
      return;
    }
    if (session.screen === 'session') {
      setAmbientLevel('session');
      return;
    }
    if (session.screen === 'ending') {
      fadeStopAmbient();
      return;
    }
    void startAmbient('idle');
  }, [prefs.sound, session.paused, session.screen]);

  useEffect(() => {
    if (session.screen === 'prep') skipPhaseCue.current = true;
  }, [session.screen]);

  useEffect(() => {
    if (!prefs.sound || session.paused) return;
    if (session.screen === 'session' && skipPhaseCue.current) {
      skipPhaseCue.current = false;
      void playCue('start');
      return;
    }
    if (session.screen !== 'session' || !session.phase) return;
    void playCue(session.phase);
  }, [prefs.sound, session.paused, session.phase, session.phaseTick, session.screen]);

  useEffect(() => {
    if (session.screen !== 'done' && session.screen !== 'ending') {
      counted.current = false;
      return;
    }
    if (session.screen !== 'ending') return;
    if (counted.current) return;
    counted.current = true;
    if (session.elapsed > 0) onPrefs(nextStreak(prefs));
    if (prefs.sound) void playCue('done');
  }, [session.screen, session.elapsed, prefs, onPrefs]);

  const setLocale = (locale: Locale) => onPrefs({ locale });
  const setPattern = (patternId: PatternId) => {
    session.setPatternId(patternId);
    onPrefs({ patternId, minutes: clampMinutes(patternId, session.minutes) });
  };
  const setMinutes = (minutes: number) => {
    session.setMinutes(minutes);
    onPrefs({ minutes });
  };
  const toggleReminder = () => {
    const reminder = !prefs.reminder;
    onPrefs({ reminder });
    syncReminder(reminder);
  };
  const saveName = (value: string) => {
    const name = value.trim().slice(0, 24);
    if (!name) return;
    onPrefs({ name, onboarded: true });
    setDraftName(name);
  };
  const clearGreeting = () => {
    onPrefs({ name: null, onboarded: true });
    setDraftName('');
  };
  const onOnboard = (e: FormEvent) => {
    e.preventDefault();
    saveName(draftName);
  };
  const begin = () => {
    session.start();
    if (prefs.sound) void startAmbient('idle');
  };

  useEffect(() => {
    if (previewShot === 'session') begin();
    if (previewShot === 'patterns') setPattern('box');
    // Capture harness only (`?shot=` on breathe.html).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [previewShot]);

  const unlockAudio = () => {
    if (prefs.sound) void startAmbient(session.screen === 'session' ? 'session' : 'idle');
  };

  const inSession = session.screen === 'prep' || session.screen === 'session' || session.screen === 'ending';
  const liveLabel = phaseLabel(session.screen, session.paused, session.phase, t);

  return (
    <div className="aire-root" style={{ ['--aire-accent' as string]: ACCENT }} onPointerDown={unlockAudio}>
      <div className="aire-backdrop">
        <img src={forestUrl()} alt="" />
        <div className="aire-scrim aire-scrim-linear" />
      </div>
      <div className="aire-ui">
        <header className="aire-top">
          <div className="aire-brand">
            <img className="aire-logo" src={logoUrl()} alt="" />
            <span className="aire-name">{t.appName}</span>
          </div>
          <span className="aire-chip">
            {prefs.streak}
            {t.days}
          </span>
        </header>

        <main className="aire-main">
          {session.screen === 'home' && !ready && (
            <form className="aire-home" onSubmit={onOnboard}>
              <div className="aire-card aire-options-card">
                <h1 className="aire-title">{t.nameAsk}</h1>
                <p className="aire-sub">{t.nameHint}</p>
                <p className="aire-label">{t.language}</p>
                <div className="aire-pills">
                  <button
                    type="button"
                    className={`aire-pill${prefs.locale === 'es' ? ' on' : ''}`}
                    onClick={() => setLocale('es')}
                  >
                    ES
                  </button>
                  <button
                    type="button"
                    className={`aire-pill${prefs.locale === 'en' ? ' on' : ''}`}
                    onClick={() => setLocale('en')}
                  >
                    EN
                  </button>
                </div>
                <p className="aire-label">{t.yourName}</p>
                <input
                  className="aire-input"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  placeholder={t.namePlaceholder}
                  autoComplete="given-name"
                  maxLength={24}
                  autoFocus
                />
                <button type="submit" className="aire-btn" disabled={!draftName.trim()}>
                  {t.continue}
                </button>
              </div>
            </form>
          )}

          {session.screen === 'home' && ready && !optionsOpen && (
            <div className="aire-home">
              <div className="aire-welcome">
                {fallback && <p className="aire-hint">{t.fallbackHint}</p>}
                {named && <p className="aire-phrase">{hello}</p>}
                <p className="aire-phrase">{phrase}</p>
              </div>
              <div className="aire-home-bottom">
              <div className="aire-card">
                <div className="aire-card-head">
                  <h1 className="aire-title">{t.patterns[session.patternId].name}</h1>
                  <p className="aire-sub">
                    {session.minutes} {t.minutesWord} · {session.pattern.rhythm}
                  </p>
                </div>
                <div className="aire-patterns">
                  {PATTERNS.map((p) => {
                    const on = p.id === session.patternId;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        className={`aire-row${on ? ' on' : ''}`}
                        aria-pressed={on}
                        onClick={() => setPattern(p.id)}
                      >
                        <span className="aire-row-left">
                          <span className="aire-dot" />
                          <span className="aire-row-copy">
                            <span className="aire-row-name">{t.patterns[p.id].name}</span>
                            <span className="aire-row-desc">{t.patterns[p.id].description}</span>
                          </span>
                        </span>
                        <span className="aire-row-rhythm">{p.rhythm}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="aire-pills">
                  {session.durations.map((m) => (
                    <button
                      key={m}
                      type="button"
                      className={`aire-pill${m === session.minutes ? ' on' : ''}`}
                      aria-pressed={m === session.minutes}
                      onClick={() => setMinutes(m)}
                    >
                      {m}m
                    </button>
                  ))}
                </div>
                <button type="button" className="aire-btn" onClick={begin}>
                  {t.begin}
                </button>
              </div>
              <div className="aire-footer">
                <button type="button" className="aire-options-link" onClick={() => setOptionsOpen(true)}>
                  {t.options}
                </button>
              </div>
              </div>
            </div>
          )}

          {session.screen === 'home' && ready && optionsOpen && (
            <div className="aire-home aire-settings">
              <div className="aire-settings-head">
                <h1 className="aire-settings-title">{t.options}</h1>
                <button type="button" className="aire-settings-done" onClick={() => setOptionsOpen(false)}>
                  {t.done}
                </button>
              </div>
              <div className="aire-card aire-settings-card">
                <div className="aire-setting">
                  <div className="aire-setting-top">
                    <p className="aire-setting-label">{t.yourName}</p>
                    {named && (
                      <button type="button" className="aire-setting-action" onClick={clearGreeting}>
                        {t.removeGreeting}
                      </button>
                    )}
                  </div>
                  <input
                    className="aire-input"
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    onBlur={() => saveName(draftName)}
                    placeholder={t.namePlaceholder}
                    maxLength={24}
                  />
                </div>
                <div className="aire-setting">
                  <p className="aire-setting-label">{t.language}</p>
                  <div className="aire-pills">
                    <button
                      type="button"
                      className={`aire-pill${prefs.locale === 'es' ? ' on' : ''}`}
                      onClick={() => setLocale('es')}
                    >
                      Español
                    </button>
                    <button
                      type="button"
                      className={`aire-pill${prefs.locale === 'en' ? ' on' : ''}`}
                      onClick={() => setLocale('en')}
                    >
                      English
                    </button>
                  </div>
                </div>
                <div className="aire-setting aire-setting-row">
                  <p className="aire-setting-label">{t.sound}</p>
                  <button
                    type="button"
                    className={`aire-switch${prefs.sound ? ' on' : ''}`}
                    aria-pressed={prefs.sound}
                    aria-label={prefs.sound ? t.soundOn : t.soundOff}
                    onClick={() => onPrefs({ sound: !prefs.sound })}
                  />
                </div>
                <div className="aire-setting aire-setting-row">
                  <p className="aire-setting-label">{t.reminder}</p>
                  <button
                    type="button"
                    className={`aire-switch${prefs.reminder ? ' on' : ''}`}
                    aria-pressed={prefs.reminder}
                    aria-label={prefs.reminder ? t.reminderOn : t.reminderOff}
                    onClick={toggleReminder}
                  />
                </div>
              </div>
            </div>
          )}

          {inSession && (
            <div className={`aire-session${session.screen === 'prep' ? ' prep' : ''}${session.screen === 'ending' ? ' ending' : ''}${session.paused ? ' paused' : ''}`}>
              <div className="aire-orb-wrap">
                <div className="aire-ring" />
                <div className="aire-halo" />
                <div
                  className="aire-orb"
                  style={{ transform: `scale(${session.orbScale})`, transition: session.orbTransition }}
                >
                  <span className="aire-count">{session.paused ? '·' : session.count}</span>
                  <PhaseCrossfade text={liveLabel} />
                </div>
              </div>
              <div className="aire-progress">
                <span style={{ width: `${session.progress * 100}%` }} />
              </div>
              <div className="aire-bar">
                <span>
                  <span className="aire-bar-name">{t.patterns[session.patternId].name}</span>
                  <span className="aire-bar-meta">
                    {session.screen === 'prep'
                      ? t.getReady
                      : `${session.remaining} ${t.left} · ${t.cycle.toLowerCase()} ${session.cycle}`}
                  </span>
                </span>
                <span className="aire-bar-actions">
                  <button type="button" className="aire-pause" onClick={session.togglePause}>
                    {session.paused ? t.resume : t.pause}
                  </button>
                  <button type="button" className="aire-end" onClick={session.end}>
                    {t.end}
                  </button>
                </span>
              </div>
            </div>
          )}

          {session.screen === 'done' && (
            <div className="aire-complete">
              <div className="aire-complete-copy">
                <p className="aire-done-kicker">{t.sessionComplete}</p>
                <h1 className="aire-done-title">{t.nicelyDone}</h1>
              </div>
              <div className="aire-minutes-circle">
                <strong>{session.doneMinutes}</strong>
                <span>{t.minutesWord}</span>
              </div>
              <div className="aire-actions">
                <button type="button" className="aire-btn-glass" onClick={session.goHome}>
                  {t.done}
                </button>
                <button type="button" className="aire-btn" onClick={begin}>
                  {t.again}
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
