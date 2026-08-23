import type { ButtonHTMLAttributes } from 'react';
import { btnGlass, btnPrimary, btnSmall } from '../theme';

type Variant = 'primary' | 'glass' | 'small';

const VARIANTS: Record<Variant, string> = {
  primary: btnPrimary,
  glass: btnGlass,
  small: btnSmall,
};

export function Button({
  variant = 'primary',
  className = '',
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button {...rest} className={`${VARIANTS[variant]} ${className}`} />;
}
