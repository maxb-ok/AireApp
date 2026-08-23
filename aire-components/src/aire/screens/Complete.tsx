import { Button } from '../primitives/Button';
import { cardBase } from '../theme';
import type { BreathSession } from '../hooks/useBreathSession';

export function Complete({ session }: { session: BreathSession }) {
  const rows: [string, string | number][] = [
    ['Pattern', session.pattern.name],
    ['Breaths', session.breaths],
    ['Streak', `${session.streak} days`],
  ];

  return (
    <div className={`${cardBase} w-[440px] items-center px-[30px] pb-[30px] pt-8`}>
      <p className="text-[13.5px] text-white/[0.45]">Session complete</p>
      <h1 className="mt-1.5 text-[34px] font-semibold tracking-[-1.1px] text-white">Nicely done.</h1>

      <div className="my-[34px] flex size-[180px] flex-col items-center justify-center gap-1.5 rounded-full border border-white/[0.26] bg-white/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
        <span className="text-[52px] font-extralight leading-none tracking-[-2px] text-white">
          {session.doneMinutes}
        </span>
        <span className="text-[11px] uppercase tracking-[2.2px] text-white/50">minutes</span>
      </div>

      <div className="w-full rounded-[14px] border border-white/[0.13] bg-white/[0.06] px-[18px] py-0.5">
        {rows.map(([k, v], i) => (
          <div
            key={k}
            className={`flex justify-between py-3.5 ${i < rows.length - 1 ? 'border-b border-white/[0.07]' : ''}`}
          >
            <span className="text-sm text-white/50">{k}</span>
            <span className="text-[14.5px] font-medium text-white">{v}</span>
          </div>
        ))}
      </div>

      <div className="mt-[18px] flex w-full gap-[9px]">
        <Button variant="glass" className="flex-1" onClick={session.goHome}>Home</Button>
        <Button className="h-12 flex-1 text-[15px]" onClick={session.start}>Again</Button>
      </div>
    </div>
  );
}
