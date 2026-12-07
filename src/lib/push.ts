import { api } from './api';
import { detectInstallPlatform, isStandaloneMode } from './pwaInstall';
import type { PushInfo, PushSubscribeBody } from '../shared/push';

/** Which account turned notifications on in this browser. Kept through sign-out, so a second person never inherits them. */
const OWNER_KEY = 'ceepa-push-owner';

export type PushSupport = 'ok' | 'needs-install' | 'blocked' | 'unsupported';

export function pushSupport(): PushSupport {
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
    // iPhones only offer notifications to apps on the Home Screen.
    const ios = detectInstallPlatform(navigator.userAgent, navigator.maxTouchPoints, navigator.platform) === 'ios';
    return ios && !isStandaloneMode() ? 'needs-install' : 'unsupported';
  }
  return Notification.permission === 'denied' ? 'blocked' : 'ok';
}

const readOwner = () => {
  try {
    return localStorage.getItem(OWNER_KEY);
  } catch {
    return null;
  }
};
const saveOwner = (id: string | null) => {
  try {
    if (id) localStorage.setItem(OWNER_KEY, id);
    else localStorage.removeItem(OWNER_KEY);
  } catch {
    /* storage blocked */
  }
};

/** True when this account has notifications on in this browser. */
export const isPushOn = (userId: string) => pushSupport() === 'ok' && Notification.permission === 'granted' && readOwner() === userId;

const registration = () =>
  Promise.race([
    navigator.serviceWorker.ready,
    new Promise<never>((_, reject) => window.setTimeout(() => reject(new Error('Notifications aren’t ready. Reload CEEPA and try again.')), 8000)),
  ]);

const keyBytes = (key: string) => Uint8Array.from(atob(key.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

async function subscribe(publicKey: string, offers?: boolean): Promise<void> {
  const reg = await registration();
  const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(publicKey) }));
  const { endpoint, keys } = sub.toJSON();
  const body: PushSubscribeBody = { endpoint: endpoint ?? '', p256dh: keys?.p256dh ?? '', auth: keys?.auth ?? '', offers };
  await api('/api/push/subscribe', { body });
}

/** Asks for permission and turns notifications on. Call from a tap: browsers ignore the request otherwise. */
export async function enablePush(userId: string, publicKey: string, offers?: boolean): Promise<void> {
  if ((await Notification.requestPermission()) !== 'granted') throw new Error('Notifications are blocked. Allow them for CEEPA in your browser or phone settings.');
  await subscribe(publicKey, offers);
  saveOwner(userId);
}

async function dropSubscription(tellServer: boolean): Promise<void> {
  const sub = await (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription();
  if (!sub) return;
  if (tellServer) await api('/api/push/unsubscribe', { body: { endpoint: sub.endpoint } }).catch(() => undefined);
  await sub.unsubscribe();
}

export async function disablePush(): Promise<void> {
  saveOwner(null);
  if (pushSupport() !== 'unsupported' && 'serviceWorker' in navigator) await dropSubscription(true);
}

/** On sign-out: stop this device's notifications, but turn them back on when the same person returns. */
export async function pausePush(): Promise<void> {
  if (readOwner() && 'PushManager' in window) await dropSubscription(true);
}

/** On sign-in and app start: refresh this device's subscription, or drop one left by someone else. */
export async function resumePush(userId: string): Promise<void> {
  const owner = readOwner();
  if (!owner || !('PushManager' in window)) return;
  if (owner !== userId) {
    saveOwner(null);
    await dropSubscription(true);
  } else if (isPushOn(userId)) {
    const { publicKey } = await api<PushInfo>('/api/push');
    if (publicKey) await subscribe(publicKey);
  }
}
