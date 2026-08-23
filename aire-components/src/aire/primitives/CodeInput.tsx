import { useRef } from 'react';

/**
 * Seis celdas con un input transparente encima: soporta pegar el código completo
 * y marca la celda activa en lugar de mostrar un caret.
 */
export function CodeInput({
  value,
  onChange,
  invalid,
  length = 6,
}: {
  value: string;
  onChange: (next: string) => void;
  invalid?: boolean;
  length?: number;
}) {
  const ref = useRef<HTMLInputElement>(null);

  return (
    <div className="relative mt-7" onClick={() => ref.current?.focus()}>
      <div className="flex gap-[9px]">
        {Array.from({ length }, (_, i) => {
          const filled = !!value[i];
          const active = i === value.length;
          const border = invalid
            ? 'border-[rgba(255,138,138,0.55)]'
            : active
              ? 'border-white/50'
              : 'border-white/[0.14]';
          const bg = invalid
            ? 'bg-[rgba(255,138,138,0.1)]'
            : filled
              ? 'bg-white/[0.11]'
              : 'bg-white/[0.05]';
          return (
            <div
              key={i}
              className={`flex h-[60px] flex-1 items-center justify-center rounded-xl border text-[22px] font-medium text-white transition-colors ${bg} ${border}`}
            >
              {value[i] ?? ''}
            </div>
          );
        })}
      </div>
      <input
        ref={ref}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={length}
        aria-label="Verification code"
        className="absolute inset-0 size-full cursor-text border-none bg-transparent text-transparent caret-transparent outline-none"
      />
    </div>
  );
}
