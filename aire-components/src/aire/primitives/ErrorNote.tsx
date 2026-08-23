import type { ReactNode } from 'react';
import { ERROR_TEXT } from '../theme';

export function ErrorNote({ children }: { children: ReactNode }) {
  return (
    <div className="mt-2.5 flex items-center gap-2">
      <span
        aria-hidden
        className={`flex size-3.5 shrink-0 items-center justify-center rounded-full border border-[rgba(255,138,138,0.6)] text-[10px] font-bold ${ERROR_TEXT}`}
      >
        !
      </span>
      <span role="alert" className={`text-[13px] tracking-[-0.1px] ${ERROR_TEXT}`}>
        {children}
      </span>
    </div>
  );
}
