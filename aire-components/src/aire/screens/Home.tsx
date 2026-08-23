import { PATTERNS } from '../patterns';
import { Button } from '../primitives/Button';
import { DurationPills } from '../primitives/DurationPills';
import { PatternRow } from '../primitives/PatternRow';
import { cardBase } from '../theme';
import type { BreathSession } from '../hooks/useBreathSession';

export function Home({
  session,
  accent,
  onSignOut,
  now = 'Tonight · 9:41 PM',
}: {
  session: BreathSession;
  accent: string;
  onSignOut?: () => void;
  now?: string;
}) {
  return (
    <div className={`${cardBase} w-[460px] px-[30px] pb-[30px] pt-7`}>
      <div className="flex items-center justify-between">
        <span className="shrink-0 whitespace-nowrap text-[13px] tracking-[-0.1px] text-white/50">{now}</span>
        {onSignOut && (
          <button
            onClick={onSignOut}
            className="h-8 shrink-0 whitespace-nowrap rounded-lg border border-white/[0.14] bg-white/[0.06] px-[13px] text-[12.5px] text-white/60 transition-colors hover:bg-white/[0.1]"
          >
            Sign out
          </button>
        )}
      </div>

      <h1 className="mt-[26px] text-[32px] font-semibold tracking-[-1px] text-white">{session.pattern.name}</h1>
      <p className="mt-1.5 text-[14.5px] text-white/[0.42]">
        {session.minutes} minutes · {session.pattern.rhythm}
      </p>

      <div className="mt-7 flex flex-col gap-[9px]">
        {PATTERNS.map((p) => (
          <PatternRow
            key={p.id}
            pattern={p}
            accent={accent}
            selected={p.id === session.patternId}
            onSelect={() => session.setPatternId(p.id)}
          />
        ))}
      </div>

      <div className="mt-3.5">
        <DurationPills value={session.minutes} onChange={session.setMinutes} />
      </div>

      <Button className="mt-[22px] h-[52px] text-base" onClick={session.start}>Begin</Button>
      <p className="mt-3.5 text-center text-[12.5px] text-white/[0.32]">{session.streak}-day streak</p>
    </div>
  );
}
