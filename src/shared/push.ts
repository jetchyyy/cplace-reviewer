/** Push notifications, shared by the app and the Worker. */

export interface PushPrefs {
  /** Evening streak reminder. */
  reminders: boolean;
  /** Payment results. */
  account: boolean;
  /** News and Pro offers: a separate opt-in, off by default. */
  offers: boolean;
}

export const DEFAULT_PUSH_PREFS: PushPrefs = { reminders: true, account: true, offers: false };

/** GET /api/push. publicKey is null until the VAPID_JWK secret is set. */
export interface PushInfo {
  publicKey: string | null;
  prefs: PushPrefs;
}

/** POST /api/push/subscribe */
export interface PushSubscribeBody {
  endpoint: string;
  p256dh: string;
  auth: string;
  /** Set when the person was asked about news and offers. */
  offers?: boolean;
}

/** GET /api/admin/push */
export interface AdminPushInfo {
  configured: boolean;
  /** People with notifications on. */
  people: number;
  /** Of those, people who opted in to news and offers. */
  offers: number;
}

/** What the service worker receives. */
export interface PushPayload {
  title: string;
  body: string;
  url: string;
  tag: string;
}

export const PUSH_TITLE_MAX = 50;
export const PUSH_BODY_MAX = 140;

/** The Worker posts to these addresses, so only real browser push services are accepted. */
export function isPushEndpoint(raw: unknown): raw is string {
  if (typeof raw !== 'string' || raw.length > 1000) return false;
  try {
    const u = new URL(raw);
    return (
      u.protocol === 'https:' && !u.port && !u.username &&
      /^(fcm\.googleapis\.com|(.+\.)?push\.services\.mozilla\.com|(.+\.)?push\.apple\.com|(.+\.)?notify\.windows\.com)$/.test(u.hostname)
    );
  } catch {
    return false;
  }
}

/** A page in CEEPA, e.g. /plans. Never another site. */
export const isAppPath = (v: unknown): v is string => typeof v === 'string' && /^\/(?![/\\])[\w\-/?=&#%.]{0,200}$/.test(v);
