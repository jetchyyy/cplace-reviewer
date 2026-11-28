import React from 'react';
import { cn } from '../../lib/utils';
import monoColor from '../../assets/brand/logo-mono.svg';
import monoReverse from '../../assets/brand/logo-mono-rev.svg';
import stackedColor from '../../assets/brand/logo-stacked.svg';
import stackedReverse from '../../assets/brand/logo-stacked-rev.svg';

/**
 * Odyssey logo, supplied vector artwork only (Brand Bible §02-03).
 * Light surfaces use full colour; navy/dark surfaces use the reversed version.
 * Minimum sizes: monogram 32px tall, stacked 56px tall. Never retype the wordmark.
 */
interface BrandMarkProps {
  variant?: 'monogram' | 'stacked';
  /** Height in px. */
  height?: number;
  /** Always use the reversed artwork (for navy surfaces in light mode). */
  reverse?: boolean;
  className?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ variant = 'monogram', height, reverse = false, className }) => {
  const min = variant === 'stacked' ? 56 : 32;
  const h = Math.max(min, height ?? min);
  const color = variant === 'stacked' ? stackedColor : monoColor;
  const rev = variant === 'stacked' ? stackedReverse : monoReverse;
  const style = { height: h, width: 'auto' } as const;

  if (reverse) {
    return <img src={rev} alt="Odyssey" style={style} className={className} draggable={false} />;
  }
  return (
    <>
      <img src={color} alt="Odyssey" style={style} className={cn('dark:hidden', className)} draggable={false} />
      <img src={rev} alt="Odyssey" style={style} className={cn('hidden dark:block', className)} draggable={false} />
    </>
  );
};

export default BrandMark;
