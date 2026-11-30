import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Megaphone, X } from 'lucide-react';
import { useSession } from '../../lib/auth';
import { cn } from '../../lib/utils';

const DISMISSED_KEY = 'ceepa-dismissed-announcement';

/** The live admin announcement, shown once per announcement until dismissed. */
export const AnnouncementBanner: React.FC = () => {
  const { announcement: a } = useSession();
  const [dismissed, setDismissed] = useState<string | null>(() => {
    try {
      return localStorage.getItem(DISMISSED_KEY);
    } catch {
      return null;
    }
  });
  if (!a || dismissed === String(a.id)) return null;

  const close = () => {
    setDismissed(String(a.id));
    try {
      localStorage.setItem(DISMISSED_KEY, String(a.id));
    } catch {
      /* ignore */
    }
  };
  const tone = {
    info: 'bg-navy text-warm-white',
    success: 'bg-green-600 text-white',
    warning: 'bg-blue-500 text-slate-900',
  }[a.tone];
  const external = a.linkUrl?.startsWith('https://');

  return (
    <div role="status" className={cn('shrink-0 flex items-center gap-3 px-4 md:px-6 py-2.5 text-sm', tone)}>
      <Megaphone className="w-4 h-4 shrink-0" aria-hidden />
      <p className="flex-1 min-w-0 leading-snug">
        {a.message}
        {a.linkUrl && (
          <>
            {' '}
            {external ? (
              <a href={a.linkUrl} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-2">
                {a.linkLabel || 'Learn more'}
              </a>
            ) : (
              <Link to={a.linkUrl} className="font-semibold underline underline-offset-2">
                {a.linkLabel || 'Learn more'}
              </Link>
            )}
          </>
        )}
      </p>
      <button type="button" onClick={close} aria-label="Dismiss announcement" className="p-1.5 -mr-1.5 rounded-lg hover:bg-black/10">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

export default AnnouncementBanner;
