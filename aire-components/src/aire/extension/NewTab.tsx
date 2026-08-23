import { PATTERNS } from '../patterns';
import { useBreathSession } from '../hooks/useBreathSession';
import { DurationPills } from '../primitives/DurationPills';
import { ACCENT_EXTENSION, controlOn, controlRest, glass } from '../theme';

/** Override de pestaña nueva. */
export function NewTab({
  backgroundUrl,
  accent = ACCENT_EXTENSION,
  onSkip,
}: {
  backgroundUrl: string;
  accent?: string;
  onSkip?: () => void;
}) {
  const session = useBreathSession();

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden p-12">
      <img src={backgroundUrl} alt="" className="absolute inset-0 size-full object-cover" />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: 'linear-gradient(180deg,rgba(6,7,14,.38) 0%,rgba(6,7,14,.26) 45%,rgba(6,7,14,.7) 100%)',
        }}
      />

      <div className="relative flex flex-col items-center gap-[34px]">
        <div className="text-center">
          <h1 className="text-[44px] font-semibold tracking-[-1.6px] text-white [text-shadow:0_2px_30px_rgba(0,0,0,0.5)]">
            One breath before you go
          </h1>
          <p className="mt-2.5 text-[15px] text-white/70 [text-shadow:0_1px_12px_rgba(0,0,0,0.6)]">
            {session.streak}-day streak · {session.pattern.name} for {session.minutes} minutes
          </p>
        </div>

        <div className={`flex gap-2.5 rounded-[20px] p-3 ${glass}`}>
          {PATTERNS.map((p) => {
            const on = p.id === session.patternId;
            return (
              <button
                key={p.id}
                onClick={() => session.setPatternId(p.id)}
                className={`flex flex-col items-start gap-1 rounded-[14px] border px-[18px] py-3.5 text-left transition-colors ${
                  on ? controlOn : controlRest
                }`}
              >
                <span className={`text-[15px] font-medium tracking-[-0.2px] ${on ? 'text-white' : 'text-white/[0.62]'}`}>
                  {p.name}
                </span>
                <span className="text-[12.5px] tabular-nums" style={{ color: on ? accent : 'rgba(255,255,255,.35)' }}>
                  {p.rhythm}
                </span>
              </button>
            );
          })}
          <div className="mx-1 my-1.5 w-px bg-white/[0.12]" />
          <div className="w-[236px]">
            <DurationPills value={session.minutes} onChange={session.setMinutes} />
          </div>
        </div>

        <button
          onClick={session.start}
          className="h-[52px] rounded-[14px] bg-white px-[46px] text-base font-semibold tracking-[-0.2px] text-[#0B0B12] shadow-[0_20px_40px_rgba(0,0,0,0.35)] transition-opacity hover:opacity-90"
        >
          Begin {session.minutes} minutes
        </button>

        <button onClick={onSkip} className="text-[13px] text-white/60 hover:text-white/85">
          Skip to my tabs
        </button>
      </div>
    </div>
  );
}
