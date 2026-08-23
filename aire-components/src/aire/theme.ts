export const ACCENT = '#9DB4FF';
export const ACCENT_EXTENSION = '#D9B08C';

/** Placa de vidrio: pantallas, barras, paneles sobre la foto. */
export const glass =
  'bg-[rgba(8,10,18,0.5)] backdrop-blur-[28px] backdrop-saturate-[1.2] border border-white/[0.16] ' +
  'shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_34px_80px_rgba(0,0,0,0.5)]';

/** Vidrio chico: pills, chips, botones secundarios. */
export const glassSmall =
  'bg-[rgba(8,10,18,0.5)] backdrop-blur-[20px] border border-white/[0.18]';

export const cardBase = `rounded-3xl ${glass} flex flex-col animate-fadeUp`;

export const controlRest = 'bg-white/[0.05] border-white/[0.12]';
export const controlOn = 'bg-white/[0.11] border-white/[0.34]';

export const btnPrimary =
  'h-[50px] w-full rounded-xl bg-white text-[15.5px] font-semibold tracking-[-0.2px] text-[#0B0B12] ' +
  'transition-opacity hover:opacity-90 disabled:bg-white/[0.06] disabled:text-white/35 disabled:hover:opacity-100';

export const btnGlass =
  'h-12 rounded-xl text-[15px] font-medium text-white bg-white/[0.06] border border-white/[0.12] ' +
  'transition-colors hover:bg-white/[0.1]';

export const btnSmall =
  'h-9 px-4 rounded-[10px] text-[13px] text-white whitespace-nowrap shrink-0 ' +
  'bg-[rgba(8,10,18,0.5)] backdrop-blur-[20px] border border-white/[0.2] transition-colors hover:bg-white/[0.12]';

export const input =
  'h-[50px] w-full rounded-xl px-[15px] text-[15px] text-white outline-none transition-colors ' +
  'bg-white/[0.07] placeholder:text-white/[0.28] focus:bg-white/[0.11] focus:border-white/50';

export const label = 'text-[11px] font-semibold uppercase tracking-[1.6px] text-white/[0.38]';

export const title = 'text-[30px] font-semibold tracking-[-0.9px] text-white';
export const subtitle = 'mt-2 text-[14.5px] leading-[1.5] text-white/[0.45]';

export const ERROR_TEXT = 'text-[#FF8A8A]';

/** Los dos scrims sobre la foto. Ambos pointer-events-none. */
export const SCRIM_LINEAR =
  'linear-gradient(180deg,rgba(6,7,14,.5) 0%,rgba(6,7,14,.34) 45%,rgba(6,7,14,.72) 100%)';
export const SCRIM_RADIAL =
  'radial-gradient(62% 56% at 50% 46%,rgba(6,7,14,.42) 0%,rgba(6,7,14,0) 100%)';
