import type { Pattern } from '../patterns';
import { controlOn, controlRest } from '../theme';

export function PatternRow({
  pattern,
  selected,
  accent,
  onSelect,
  compact,
}: {
  pattern: Pattern;
  selected: boolean;
  accent: string;
  onSelect: () => void;
  compact?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`flex w-full items-center justify-between gap-3 rounded-[14px] border text-left transition-colors ${
        compact ? 'px-[13px] py-[11px]' : 'px-[17px] py-[15px]'
      } ${selected ? controlOn : controlRest}`}
    >
      <span className="flex items-center gap-[11px]">
        <span
          className="size-2.5 shrink-0 rounded-full"
          style={{ background: selected ? accent : 'rgba(255,255,255,.22)' }}
        />
        <span className="flex flex-col gap-[3px]">
          <span
            className={`${compact ? 'text-sm' : 'text-[15.5px]'} font-medium tracking-[-0.2px] ${
              selected ? 'text-white' : 'text-white/[0.62]'
            }`}
          >
            {pattern.name}
          </span>
          {!compact && <span className="text-[12.5px] text-white/[0.38]">{pattern.description}</span>}
        </span>
      </span>
      <span className="text-sm tabular-nums" style={{ color: selected ? accent : 'rgba(255,255,255,.35)' }}>
        {pattern.rhythm}
      </span>
    </button>
  );
}
