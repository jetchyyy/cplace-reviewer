import React, { useEffect, useState } from 'react';
import { Bell } from 'lucide-react';
import { Button } from '../common/Button';
import { Card } from '../common/Card';
import { api } from '../../lib/api';
import { useSession } from '../../lib/auth';
import { disablePush, enablePush, isPushOn, pushSupport } from '../../lib/push';
import type { PushInfo, PushPrefs } from '../../shared/push';

const CHOICES: { key: keyof PushPrefs; label: string; hint: string }[] = [
  { key: 'reminders', label: 'Study reminders', hint: 'At 7 PM, only if you haven’t reviewed that day.' },
  { key: 'account', label: 'Payment updates', hint: 'When we approve or reject a payment.' },
  { key: 'offers', label: 'News and Pro offers', hint: 'Now and then, never at night.' },
];

const WHY = {
  'needs-install': 'On iPhone and iPad, add CEEPA to your Home Screen first, then open it from there to turn on notifications.',
  blocked: 'Notifications are blocked for CEEPA. Allow them in your browser or phone settings, then reload this page.',
  unsupported: 'This browser can’t show notifications. Try Chrome, or Safari on a recent iPhone.',
} as const;

export const NotificationSettings: React.FC = () => {
  const { session } = useSession();
  const userId = session?.userId ?? '';
  const [info, setInfo] = useState<PushInfo | null>(null);
  const [on, setOn] = useState(() => isPushOn(userId));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<PushInfo>('/api/push').then(setInfo).catch(() => undefined);
  }, []);

  if (!info?.publicKey) return null; // not set up yet
  const { publicKey } = info;
  const support = pushSupport();

  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await work();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setOn(isPushOn(userId));
      setBusy(false);
    }
  };

  const change = (key: keyof PushPrefs, value: boolean) =>
    run(async () => {
      const prefs = { ...info.prefs, [key]: value };
      await api('/api/push/prefs', { method: 'PUT', body: prefs });
      setInfo({ ...info, prefs });
    });

  return (
    <Card className="p-6">
      <div className="flex justify-between items-center gap-3">
        <h3 className="font-display font-bold text-base text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <Bell className="w-5 h-5 text-blue-600" />
          Notifications
        </h3>
        {support === 'ok' && (
          <Button variant={on ? 'secondary' : 'accent'} size="sm" disabled={busy} onClick={() => run(() => (on ? disablePush() : enablePush(userId, publicKey)))}>
            {on ? 'Turn off' : 'Turn on'}
          </Button>
        )}
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
        {support !== 'ok' ? WHY[support] : on ? 'On for this device. The choices below apply to all your devices.' : 'Off on this device.'}
      </p>
      {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400 mt-2">{error}</p>}
      <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
        {CHOICES.map((c) => (
          <label key={c.key} className="flex items-center justify-between gap-4 py-3">
            <span>
              <span className="block text-sm font-semibold text-slate-700 dark:text-slate-200">{c.label}</span>
              <span className="block text-xs text-slate-500 dark:text-slate-400 mt-0.5">{c.hint}</span>
            </span>
            <input
              type="checkbox"
              role="switch"
              checked={info.prefs[c.key]}
              disabled={busy}
              onChange={(e) => change(c.key, e.target.checked)}
              className="w-5 h-5 shrink-0 accent-blue-500"
            />
          </label>
        ))}
      </div>
    </Card>
  );
};
