import { DURATIONS, type Duration } from '../patterns';
import { controlOn, controlRest } from '../theme';

export function DurationPills({
  value,
  onChange,
  compact,
}: {
  value: Duration;
  onChange: (m: Duration) => void;
  compact?: boolean;
}) {
  return (
    <div className={`flex ${compact ? 'gap-[7px]' : 'gap-2'}`}>
      {DURATIONS.map((m) => {
        const on = m === value;
        return (
          <button
            key={m}
            type="button"
            onClick={() => onChange(m)}
            aria-pressed={on}
            className={`flex-1 rounded-[11px] border font-medium transition-colors ${
              compact ? 'h-9 text-[12.5px]' : 'h-[42px] text-[13.5px]'
            } ${on ? `${controlOn} text-white` : `${controlRest} text-white/50`}`}
          >
            {m}m
          </button>
        );
      })}
    </div>
  );
}
