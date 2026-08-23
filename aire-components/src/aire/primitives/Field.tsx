import type { InputHTMLAttributes } from 'react';
import { input, label as labelCls } from '../theme';

export function Field({
  label,
  invalid,
  className = '',
  ...rest
}: InputHTMLAttributes<HTMLInputElement> & { label: string; invalid?: boolean }) {
  return (
    <>
      <div className={`mb-2 mt-[30px] ${labelCls}`}>{label}</div>
      <input
        {...rest}
        aria-invalid={invalid}
        className={`${input} border ${
          invalid ? 'border-[rgba(255,138,138,0.55)] bg-[rgba(255,138,138,0.06)]' : 'border-white/[0.16]'
        } ${className}`}
      />
    </>
  );
}
