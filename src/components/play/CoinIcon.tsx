import React, { useId } from 'react';

/** A gold game coin: thick rim, embossed star and a shine, readable from 12px up. */
export const CoinIcon: React.FC<{ className?: string }> = ({ className }) => {
  const id = useId();
  const face = `${id}-face`;
  const rim = `${id}-rim`;
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden focusable="false">
      <defs>
        <radialGradient id={face} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#FFF4B8" />
          <stop offset="45%" stopColor="#FCD34D" />
          <stop offset="100%" stopColor="#F59E0B" />
        </radialGradient>
        <linearGradient id={rim} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#92400E" />
        </linearGradient>
      </defs>
      {/* edge, offset down so the coin looks thick */}
      <circle cx="12" cy="13" r="10.5" fill={`url(#${rim})`} />
      <circle cx="12" cy="11.5" r="10.5" fill={`url(#${face})`} stroke="#B45309" strokeWidth="1" />
      <circle cx="12" cy="11.5" r="7.6" fill="none" stroke="#D97706" strokeWidth="1.1" opacity="0.75" />
      <path
        d="M12 6.6l1.5 3.05 3.36.49-2.43 2.37.57 3.35L12 14.28l-3 1.58.57-3.35-2.43-2.37 3.36-.49z"
        fill="#FBBF24"
        stroke="#B45309"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
      <path d="M6.2 8.2a7 7 0 0 1 4-3.4" fill="none" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" opacity="0.8" />
    </svg>
  );
};

export default CoinIcon;
