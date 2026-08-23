/** El orbe de la sesión. size es el diámetro del vidrio; el anillo va 40px más grande. */
export function Orb({
  scale,
  transition,
  size = 260,
  count,
  phaseLabel,
  countClass = 'text-[62px]',
}: {
  scale: number;
  transition: string;
  size?: number;
  count: number;
  phaseLabel: string;
  countClass?: string;
}) {
  const ring = size + 40;
  return (
    <div className="relative flex w-full flex-1 items-center justify-center">
      <div className="absolute rounded-full border border-white/[0.14]" style={{ width: ring, height: ring }} />
      <div
        className="absolute animate-pulseRing rounded-full"
        style={{
          width: ring,
          height: ring,
          background: 'radial-gradient(circle,rgba(6,7,14,.45) 0%,rgba(6,7,14,0) 72%)',
        }}
      />
      <div
        className="relative flex flex-col items-center justify-center gap-2 rounded-full border border-white/[0.32] bg-[rgba(10,12,20,0.42)] shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_30px_70px_rgba(0,0,0,0.45)] backdrop-blur-[26px] backdrop-saturate-[1.2]"
        style={{ width: size, height: size, transform: `scale(${scale})`, transition }}
      >
        <span className={`${countClass} font-extralight leading-none tracking-[-2px] tabular-nums text-white`}>
          {count}
        </span>
        <span className="text-[11.5px] uppercase tracking-[2.4px] text-white/70">{phaseLabel}</span>
      </div>
    </div>
  );
}
