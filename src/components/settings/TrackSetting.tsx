import React, { useState } from 'react';
import { GraduationCap } from 'lucide-react';
import { Card } from '../common/Card';
import { api } from '../../lib/api';
import { useProfile, DEFAULT_DAILY_QUESTIONS, type Profile } from '../../lib/profile';
import { toApiProfile } from '../../lib/sync';
import { TRACKS, useTrack, type TrackId } from '../../lib/tracks';
import { cn } from '../../lib/utils';

/**
 * Settings card for switching between the CPA board exam and a technician certification.
 * Progress is kept per subject, so switching back later picks up where the user left off.
 */
export const TrackSetting: React.FC = () => {
  const { profile, setProfile } = useProfile();
  const current = useTrack();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (TRACKS.length < 2) return null;

  const pick = async (id: TrackId) => {
    if (id === current.id || saving) return;
    const next: Profile = {
      status: profile?.status ?? 'first-taker',
      dailyQuestions: profile?.dailyQuestions ?? DEFAULT_DAILY_QUESTIONS,
      ...profile,
      track: id,
      // focus subjects and the exam date belong to the old track
      focusSubjects: [],
      targetExam: undefined,
    };
    setSaving(true);
    setError(null);
    try {
      await api('/api/profile', { method: 'PUT', body: toApiProfile(next) });
      setProfile(next);
    } catch {
      setError('Could not switch right now. Check your connection and try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="p-6">
      <h3 className="font-display font-bold text-base text-slate-800 dark:text-slate-100 mb-1 flex items-center gap-2">
        <GraduationCap className="w-5 h-5 text-blue-600" />
        What you&rsquo;re reviewing for
      </h3>
      <p className="text-[10px] text-slate-400 mb-4">Your progress in each exam is kept when you switch.</p>
      <div role="radiogroup" aria-label="Exam" className="grid gap-2 sm:grid-cols-2">
        {TRACKS.map((t) => {
          const on = t.id === current.id;
          return (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={on}
              disabled={saving}
              onClick={() => void pick(t.id)}
              className={cn(
                'text-left rounded-xl border-2 px-3.5 py-2.5 transition-colors disabled:opacity-60',
                on ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/30' : 'border-slate-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-800',
              )}
            >
              <span className="block text-xs font-bold text-slate-800 dark:text-slate-100">{t.id === 'cpa' ? 'CPA Licensure Exam' : t.name}</span>
              <span className="block text-[10px] text-slate-400 mt-0.5">{t.short}</span>
            </button>
          );
        })}
      </div>
      {error && <p role="alert" className="text-xs text-red-600 dark:text-red-400 mt-3">{error}</p>}
    </Card>
  );
};
