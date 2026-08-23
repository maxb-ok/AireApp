import { Orb } from '../primitives/Orb';
import { glassSmall } from '../theme';
import type { BreathSession } from '../hooks/useBreathSession';

/** Sin placa de vidrio: la sesión va directo sobre la foto. */
export function Session({ session, accent }: { session: BreathSession; accent: string }) {
  return (
    <div className="relative flex h-full w-[420px] flex-col items-center">
      <div className="flex w-full items-center justify-between">
        <button
          onClick={session.end}
          className={`${glassSmall} h-9 rounded-[10px] px-4 text-[13px] text-white transition-colors hover:bg-white/[0.12]`}
        >
          End
        </button>
        <span className={`${glassSmall} flex h-9 items-center rounded-[10px] px-[15px] text-[13.5px] tabular-nums text-white/80`}>
          {session.remaining}
        </span>
      </div>

      <Orb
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

      <div className="mt-4 flex w-full items-center justify-between rounded-[18px] border border-white/[0.16] bg-[rgba(8,10,18,0.5)] px-[18px] py-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_24px_60px_rgba(0,0,0,0.45)] backdrop-blur-[28px] backdrop-saturate-[1.2]">
        <span className="flex flex-col gap-[3px]">
          <span className="text-[15px] font-medium tracking-[-0.2px] text-white">{session.pattern.name}</span>
          <span className="text-[12.5px] text-white/[0.38]">
            Cycle {session.cycle} · {session.pattern.rhythm}
          </span>
        </span>
        <button
          onClick={session.togglePause}
          className="h-10 rounded-[11px] border border-white/20 bg-white/[0.08] px-[22px] text-sm font-medium text-white transition-colors hover:bg-white/[0.14]"
        >
          {session.paused ? 'Resume' : 'Pause'}
        </button>
      </div>
    </div>
  );
}
