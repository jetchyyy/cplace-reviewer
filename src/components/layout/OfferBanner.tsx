import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, X } from 'lucide-react';
import { offerHeadline, timeLeft } from '../../lib/offer';
import type { Offer } from '../../shared/billing';

const DISMISSED_KEY = 'ceepa-dismissed-offer';
const readDismissed = () => {
  try {
    return localStorage.getItem(DISMISSED_KEY);
  } catch {
    return null;
  }
};

/** A live promo code with its countdown (admin dashboard > Promo codes). `preview` is the admin's own look at it. */
export const OfferBanner: React.FC<{ offer: Offer | null; preview?: boolean }> = ({ offer, preview }) => {
  const [dismissed, setDismissed] = useState(readDismissed);
  const [now, setNow] = useState(() => Date.now());
  const endsAt = offer?.endsAt ?? null;
  // Editing the offer shows it again to people who closed the old one.
  const key = offer && [offer.id, endsAt, offer.text].join('|');
  const hidden = !offer || (!preview && dismissed === key);

  useEffect(() => {
    if (!endsAt || hidden) return;
    setNow(Date.now());
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [endsAt, hidden]);

  if (hidden) return null;
  const left = endsAt ? timeLeft(endsAt, now) : null;
  if (endsAt && !left) return null;

  const close = () => {
    setDismissed(key);
    try {
      localStorage.setItem(DISMISSED_KEY, key ?? '');
    } catch {
      /* storage blocked: it just shows again next time */
    }
  };
  const button = 'shrink-0 inline-flex items-center gap-1.5 h-10 px-4 rounded-full bg-navy text-warm-white text-sm font-semibold whitespace-nowrap';

  return (
    <aside aria-label="Current offer" className="shrink-0 flex items-center gap-2 pl-4 pr-2 py-2 bg-voyage text-navy text-sm">
      <div className="flex-1 min-w-0 flex items-center justify-between sm:justify-center gap-3 sm:gap-5">
        <div className="min-w-0 sm:flex sm:items-center sm:gap-5 leading-snug">
          <p className="font-medium">
            {offerHeadline(offer)} <span aria-hidden>&middot;</span> <strong className="font-bold">{offer.code}</strong>
          </p>
          {left && (
            <p className="tabular-nums sm:border-l sm:border-navy/40 sm:pl-5">
              Ends in {left}
            </p>
          )}
        </div>
        {preview ? (
          <span className={button}>Get the deal <ArrowRight aria-hidden className="w-4 h-4" /></span>
        ) : (
          <Link to={`/plans#promo=${offer.code}`} className={`${button} hover:bg-slate-800 active:scale-[0.97] transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy`}>
            Get the deal <ArrowRight aria-hidden className="w-4 h-4" />
          </Link>
        )}
      </div>
      {!preview && (
        <button type="button" onClick={close} aria-label="Close offer" className="shrink-0 p-2.5 rounded-lg hover:bg-navy/10">
          <X className="w-4 h-4" />
        </button>
      )}
    </aside>
  );
};
