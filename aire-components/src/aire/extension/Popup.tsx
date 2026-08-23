import { PATTERNS } from '../patterns';
import { useBreathSession } from '../hooks/useBreathSession';
import { Button } from '../primitives/Button';
import { DurationPills } from '../primitives/DurationPills';
import { Orb } from '../primitives/Orb';
import { PatternRow } from '../primitives/PatternRow';
import { ACCENT_EXTENSION, glass } from '../theme';

/** Popup del toolbar: 360x600. */
export function Popup({
  backgroundUrl,
  accent = ACCENT_EXTENSION,
  signedIn = true,
  onOpenWebapp,
  onContinueWithoutAccount,
}: {
  backgroundUrl: string;
  accent?: string;
  signedIn?: boolean;
  onOpenWebapp?: () => void;
  onContinueWithoutAccount?: () => void;
}) {
  const session = useBreathSession();

  return (
    <div className="relative h-[600px] w-[360px] overflow-hidden">
      <img src={backgroundUrl} alt="" className="absolute inset-0 size-full object-cover" />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: 'linear-gradient(180deg,rgba(6,7,14,.45) 0%,rgba(6,7,14,.32) 40%,rgba(6,7,14,.75) 100%)',
        }}
      />

      <div className="relative flex h-full flex-col p-4">
        <header className="flex items-center justify-between">
          <span className="flex items-center gap-[9px]">
            <span className="flex size-[26px] items-center justify-center rounded-full border border-white/35">
              <span className="size-[9px] rounded-full bg-white/80" />
            </span>
            <span className="text-sm font-semibold tracking-[-0.2px] text-white">Aire</span>
          </span>
          <span className="flex h-[26px] items-center rounded-lg border border-white/[0.16] bg-[rgba(8,10,18,0.5)] px-2.5 text-[11.5px] text-white/70 backdrop-blur-[18px]">
            {session.streak} days
          </span>
        </header>

        {!signedIn ? (
          <div className="flex flex-1 flex-col justify-end">
            <div className={`rounded-[18px] p-[18px] ${glass}`}>
              <h2 className="text-[17px] font-semibold tracking-[-0.4px] text-white">Sign in to sync</h2>
              <p className="mt-1.5 text-[12.5px] leading-[1.5] text-white/50">
                You can breathe without an account. Sign in on aire.app to keep your streak across devices.
              </p>
              <Button className="mt-3.5 h-11 text-sm" onClick={onOpenWebapp}>Open aire.app</Button>
              <Button variant="glass" className="mt-2 h-11 w-full text-sm" onClick={onContinueWithoutAccount}>
                Breathe without signing in
              </Button>
            </div>
          </div>
        ) : session.screen === 'home' ? (
          <div className="flex flex-1 flex-col justify-end gap-3">
            <div className={`flex flex-col gap-3 rounded-[18px] p-[18px] ${glass}`}>
              <div>
                <div className="text-[21px] font-semibold tracking-[-0.6px] text-white">{session.pattern.name}</div>
                <div className="mt-1 text-[12.5px] text-white/50">
                  {session.minutes} minutes · {session.pattern.rhythm}
                </div>
              </div>
              <div className="flex flex-col gap-[7px]">
                {PATTERNS.map((p) => (
                  <PatternRow
                    key={p.id}
                    compact
                    pattern={p}
                    accent={accent}
                    selected={p.id === session.patternId}
                    onSelect={() => session.setPatternId(p.id)}
                  />
                ))}
              </div>
              <DurationPills compact value={session.minutes} onChange={session.setMinutes} />
              <Button className="h-[46px] text-[15px]" onClick={session.start}>Begin</Button>
            </div>
            <div className="flex items-center justify-between text-[11.5px] text-white/[0.45]">
              <span>Reminder every 2h · on</span>
              <a href="/options" className="text-[#9DB4FF]">Options</a>
            </div>
          </div>
        ) : session.screen === 'session' ? (
          <div className="flex flex-1 flex-col items-center pt-2">
            <Orb
              size={190}
              countClass="text-[48px]"
              scale={session.orbScale}
              transition={session.orbTransition}
              count={session.count}
              phaseLabel={session.phaseLabel}
            />
            <div className="h-[3px] w-full overflow-hidden rounded-sm bg-[rgba(8,10,18,0.55)]">
              <div
                className="h-full transition-[width] duration-1000 ease-linear"
                style={{ width: `${session.progress * 100}%`, background: accent }}
              />
            </div>
            <div className={`mt-3 flex w-full items-center justify-between rounded-2xl px-3.5 py-3 ${glass}`}>
              <span className="flex flex-col gap-0.5">
                <span className="text-[13.5px] font-medium text-white">{session.pattern.name}</span>
                <span className="text-[11.5px] text-white/[0.45]">
                  {session.remaining} left · cycle {session.cycle}
                </span>
              </span>
              <span className="flex gap-[7px]">
                <button
                  onClick={session.togglePause}
                  className="h-[34px] rounded-[10px] border border-white/20 bg-white/10 px-3.5 text-[13px] text-white"
                >
                  {session.paused ? 'Resume' : 'Pause'}
                </button>
                <button
                  onClick={session.end}
                  className="h-[34px] rounded-[10px] border border-white/[0.14] bg-white/[0.06] px-3 text-[13px] text-white/[0.65]"
                >
                  End
                </button>
              </span>
            </div>
          </div>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center gap-5">
            <div className="text-center">
              <div className="text-[13px] text-white/50">Session complete</div>
              <div className="mt-1.5 text-[26px] font-semibold tracking-[-0.8px] text-white">Nicely done.</div>
            </div>
            <div className="flex size-[140px] flex-col items-center justify-center gap-1 rounded-full border border-white/[0.26] bg-white/[0.08]">
              <span className="text-[42px] font-extralight leading-none tracking-[-1.6px] text-white">
                {session.doneMinutes}
              </span>
              <span className="text-[10px] uppercase tracking-[2px] text-white/55">minutes</span>
            </div>
            <div className="flex w-full gap-2">
              <Button variant="glass" className="h-11 flex-1 text-sm" onClick={session.goHome}>Done</Button>
              <Button className="h-11 flex-1 text-sm" onClick={session.start}>Again</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
