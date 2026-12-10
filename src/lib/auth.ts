import { createContext, useContext } from 'react';
import { ApiError } from './api';
import type { Offer } from '../shared/billing';
import type { Announcement, Role } from '../shared/sync-keys';

export interface Session {
  userId: string;
  name: string;
  email: string;
  role: Role;
  /** Signed in but hasn't answered the onboarding questions yet (e.g. a new Google account). */
  needsOnboarding: boolean;
  /** When free (referral) or paid Pro time ends, ISO; null if never had Pro. */
  proUntil?: string | null;
}

/**
 * loading: checking for a saved login · syncing: signed in, pulling progress onto the device
 * ready: signed in and the device is up to date · signed-out
 */
export type AuthStatus = 'loading' | 'syncing' | 'ready' | 'signed-out';

export interface AuthValue {
  status: AuthStatus;
  session: Session | null;
  signOut: () => Promise<void>;
  /** True after signing out from an active session so RequireSession goes straight to /login. */
  signedOutToLogin: boolean;
  /** Live announcement for the in-app banner, if any. */
  announcement: Announcement | null;
  /** Live promo offer for the in-app banner, if any. */
  offer: Offer | null;
  /** Re-checks the session with the server (after login, sign-up or an email link). */
  refresh: () => Promise<void>;
  /** Updates when Pro ends in place (after a payment), without re-syncing the whole session. */
  setProUntil: (proUntil: string | null) => void;
}

export const AuthContext = createContext<AuthValue | null>(null);

export function useSession(): AuthValue {
  const v = useContext(AuthContext);
  if (!v) throw new Error('useSession must be used inside <AuthProvider>');
  return v;
}

/** "Juan Dela Cruz" -> "JD"; falls back to the email's first letter. */
export function initialsOf(s: Pick<Session, 'name' | 'email'>): string {
  const parts = s.name.trim().split(/\s+/).filter(Boolean);
  const letters = parts.length ? parts.slice(0, 2).map((p) => p[0]) : [s.email[0] ?? '?'];
  return letters.join('').toUpperCase();
}

/** Plain-language versions of Supabase's auth errors. */
export function friendlyAuthError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes('invalid login credentials')) return 'Wrong email or password.';
  if (m.includes('email not confirmed')) return 'Confirm your email first: choose “Email me a code instead”.';
  if (m.includes('already registered') || m.includes('already been registered')) return 'That email already has an account. Log in instead.';
  if (m.includes('rate limit') || m.includes('too many')) return 'Too many tries. Wait a minute and try again.';
  if (m.includes('password')) return message;
  if (m.includes('fetch') || m.includes('network')) return 'No connection. Check your internet and try again.';
  return 'Something went wrong. Please try again.';
}

/** The Worker's own messages are already plain; anything else is a network problem. */
export const authErrorText = (err: unknown) =>
  err instanceof ApiError ? err.message : friendlyAuthError((err as Error).message);

/** Set when an admin has suspended the account, so the login page can explain the sign-out. */
export const SUSPENDED_FLAG = 'ceepa-suspended';

/** Where privacy questions and requests go. */
export const DPO_EMAIL = 'dpo@odysseyph.com';
