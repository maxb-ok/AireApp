import type { HTMLAttributes } from 'react';
import { glass } from '../theme';

/** Placa de vidrio con el radio configurable. */
export function GlassPanel({
  className = '',
  radius = 'rounded-3xl',
  ...rest
}: HTMLAttributes<HTMLDivElement> & { radius?: string }) {
  return <div {...rest} className={`${radius} ${glass} ${className}`} />;
}
