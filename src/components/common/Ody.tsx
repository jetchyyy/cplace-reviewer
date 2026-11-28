import React from 'react';
import { cn } from '../../lib/utils';
import happy from '../../assets/ody/ody-core-happy.svg';
import celebrate from '../../assets/ody/ody-core-celebrate.svg';
import thinking from '../../assets/ody/ody-core-thinking.svg';
import concerned from '../../assets/ody/ody-core-concerned.svg';

/**
 * Ody, the Odyssey mascot (core kit). Follows the Ody Mascot Guidelines:
 * - approved expressions only: happy (welcome), celebrate (wins/launches),
 *   thinking (tips, FAQs), concerned (problems the user can fix)
 * - supplied artwork only: never tilted, recoloured, cropped or shadowed
 * - at least 64px tall, one Ody per view
 * - not used on score, analytics or results screens
 * - on navy surfaces, place it on a warm-white panel (use `panel`)
 */
const ART = { happy, celebrate, thinking, concerned } as const;

const ALT: Record<OdyExpression, string> = {
  happy: 'Ody, the Odyssey mascot, smiling',
  celebrate: 'Ody, the Odyssey mascot, celebrating',
  thinking: 'Ody, the Odyssey mascot, thinking',
  concerned: 'Ody, the Odyssey mascot, looking concerned',
};

export type OdyExpression = keyof typeof ART;

interface OdyProps {
  expression?: OdyExpression;
  /** Rendered height in px (minimum 64). */
  size?: number;
  /** Wrap in a warm-white panel; required when shown on a navy surface. */
  panel?: boolean;
  decorative?: boolean;
  className?: string;
}

export const Ody: React.FC<OdyProps> = ({
  expression = 'happy',
  size = 120,
  panel = false,
  decorative = false,
  className,
}) => {
  const h = Math.max(64, size);
  const img = (
    <img
      src={ART[expression]}
      alt={decorative ? '' : ALT[expression]}
      aria-hidden={decorative || undefined}
      width={h}
      height={h}
      style={{ height: h, width: 'auto' }}
      className="select-none pointer-events-none"
      draggable={false}
    />
  );

  // Without `panel`, Ody sits directly on light surfaces; in dark mode it still
  // gets the warm-white panel so its navy outline never disappears on navy.
  return (
    <div
      className={cn(
        'inline-flex items-center justify-center rounded-3xl',
        panel ? 'bg-warm-white p-3' : 'dark:bg-warm-white dark:p-3',
        className,
      )}
    >
      {img}
    </div>
  );
};

export default Ody;
