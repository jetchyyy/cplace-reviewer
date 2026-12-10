import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../../lib/api';
import { AuthContext, SUSPENDED_FLAG, type AuthStatus, type Session } from '../../lib/auth';
import {
  LAST_USER_KEY,
  applyProfile,
  applyRemoteState,
  clearLocalState,
  pushState,
  startAutoSync,
  takePendingProfile,
  toApiProfile,
} from '../../lib/sync';
import type { Offer } from '../../shared/billing';
import type { Announcement, MeResponse } from '../../shared/sync-keys';
import { pausePush } from '../../lib/push';
import { clearRefCode, readRefCode } from '../../lib/referral';

/**
 * Asks the Worker who is signed in (the session is an HttpOnly cookie), puts the
 * account's profile and progress on the device before the app renders, then keeps syncing.
 */
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [session, setSession] = useState<Session | null>(null);
  const [signedOutToLogin, setSignedOutToLogin] = useState(false);
  const [announcement, setAnnouncement] = useState<Announcement | null>(null);
  const [offer, setOffer] = useState<Offer | null>(null);
  const stopSyncRef = useRef<(() => void) | null>(null);
  const sessionRef = useRef<Session | null>(null);

  /** Signed out. Only wipe the device when someone was actually signed in on it. */
  const reset = useCallback((wasSignedIn: boolean) => {
    stopSyncRef.current?.();
    stopSyncRef.current = null;
    sessionRef.current = null;
    // Visitors who studied before accounts existed keep their progress; it is
    // uploaded on their first sign-in.
    if (wasSignedIn) {
      clearLocalState();
      setSignedOutToLogin(true);
    }
    setSession(null);
    setStatus('signed-out');
  }, []);

  const begin = useCallback(
    (s: Session) => {
      sessionRef.current = s;
      setSignedOutToLogin(false);
      setSession(s);
      try {
        localStorage.setItem(LAST_USER_KEY, JSON.stringify(s));
      } catch {
        /* ignore */
      }
      stopSyncRef.current?.();
      stopSyncRef.current = startAutoSync(() => reset(true));
      setStatus('ready');
    },
    [reset],
  );

  /** Re-checks the session with the Worker (on load, and after login, sign-up or an email link). */
  const refresh = useCallback(async () => {
    let me: MeResponse;
    try {
      me = await api<MeResponse>('/api/me');
    } catch {
      // Offline: open with whoever was last signed in on this device, if anyone.
      try {
        const last = JSON.parse(localStorage.getItem(LAST_USER_KEY) ?? 'null') as Session | null;
        if (last) return begin(last);
      } catch {
        /* ignore */
      }
      return reset(false);
    }

    if (!me.user) {
      if (me.suspended) {
        try {
          sessionStorage.setItem(SUSPENDED_FLAG, '1');
        } catch {
          /* ignore */
        }
      }
      return reset(sessionRef.current !== null || Boolean(me.suspended));
    }

    setStatus('syncing');
    applyRemoteState(me.state ?? []);
    let profile = me.profile;
    const pending = takePendingProfile(); // answers from a Google sign-up that just finished (Terms already accepted there)
    if (pending) {
      const p = toApiProfile(pending);
      await api('/api/profile', { method: 'PUT', body: { ...p, acceptTerms: true } }).catch((e) => console.warn('Could not save onboarding answers.', e));
      profile = { ...p, firstName: profile?.firstName ?? '' };
    }
    applyProfile(profile);
    // Came in through an invite link (e.g. via Google sign-in): link this new account to the inviter.
    // The server ignores it for older accounts or ones already linked, so it is safe to send once and forget.
    const refCode = readRefCode();
    if (refCode) {
      clearRefCode();
      await api('/api/referrals/claim', { body: { code: refCode } }).catch(() => undefined);
    }
    await pushState().catch((e) => console.warn('First sync failed; will retry.', e)); // uploads pre-login progress

    setAnnouncement(me.announcement ?? null);
    setOffer(me.offer ?? null);
    begin({
      userId: me.user.id,
      name: me.user.name,
      email: me.user.email,
      role: me.user.role ?? 'user',
      needsOnboarding: !profile?.status,
      proUntil: me.user.proUntil ?? null,
    });
  }, [begin, reset]);

  useEffect(() => {
    // Leftovers from the device-only login used before accounts.
    try {
      localStorage.removeItem('cpa-session');
      localStorage.removeItem('cpa-last-account');
    } catch {
      /* ignore */
    }
    void refresh();
    return () => stopSyncRef.current?.();
  }, [refresh]);

  const signOut = useCallback(async () => {
    await pushState().catch(() => undefined); // last save before the device is cleared
    await pausePush().catch(() => undefined); // the next person on this device shouldn't get these
    await api('/api/auth/logout', { body: {} }).catch(() => undefined);
    reset(true);
  }, [reset]);

  const setProUntil = useCallback((proUntil: string | null) => {
    const s = sessionRef.current;
    if (!s || s.proUntil === proUntil) return;
    const next = { ...s, proUntil };
    sessionRef.current = next;
    setSession(next);
    try {
      localStorage.setItem(LAST_USER_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  }, []);

  const value = useMemo(
    () => ({ status, session, signOut, signedOutToLogin, refresh, setProUntil, announcement, offer }),
    [status, session, signOut, signedOutToLogin, refresh, setProUntil, announcement, offer],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthProvider;
