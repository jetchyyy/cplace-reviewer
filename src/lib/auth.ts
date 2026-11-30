import { useLocalStorage } from '../hooks/useLocalStorage';

export interface Session {
  name: string;
  email: string;
}

const SESSION_KEY = 'cpa-session';
/** Name + email of the last account created on this device, so login can greet by name. TODO(db): remove. */
export const LAST_ACCOUNT_KEY = 'cpa-last-account';

/**
 * Local-only sign-in until the database is connected.
 * TODO(db): replace with real authentication (verify credentials server-side,
 * store a token instead of the profile).
 */
export function useSession() {
  const [session, setSession] = useLocalStorage<Session | null>(SESSION_KEY, null);
  return {
    session,
    signIn: (s: Session) => setSession(s),
    signOut: () => setSession(null),
  };
}

/** "Juan Dela Cruz" -> "JD"; falls back to the email's first letter. */
export function initialsOf(s: Session): string {
  const parts = s.name.trim().split(/\s+/).filter(Boolean);
  const letters = parts.length ? parts.slice(0, 2).map((p) => p[0]) : [s.email[0] ?? '?'];
  return letters.join('').toUpperCase();
}
