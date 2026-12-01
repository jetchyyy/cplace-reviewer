export type InstallPlatform = 'ios' | 'android' | 'desktop';

export const INSTALL_DISMISS_KEY = 'ceepa-install-dismissed';
export const INSTALL_DISMISS_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
  prompt(): Promise<void>;
}

/**
 * Returns true when the app is already running as an installed PWA
 * (standalone display mode on Android/desktop or iOS home-screen web app).
 */
export function isStandaloneMode(win: Window | undefined = typeof window !== 'undefined' ? window : undefined): boolean {
  if (!win) return false;
  const matchStandalone = typeof win.matchMedia === 'function' && win.matchMedia('(display-mode: standalone)').matches;
  const iosStandalone = Boolean((win.navigator as { standalone?: boolean } | undefined)?.standalone);
  const androidTwa = Boolean(win.document?.referrer?.startsWith('android-app://'));
  return matchStandalone || iosStandalone || androidTwa;
}

/**
 * Detects whether the user is on iOS (including iPadOS desktop-mode Safari), Android, or desktop.
 */
export function detectInstallPlatform(ua: string, maxTouchPoints = 0, platform = ''): InstallPlatform {
  if (/iphone|ipad|ipod/i.test(ua) || (platform === 'MacIntel' && maxTouchPoints > 1)) {
    return 'ios';
  }
  if (/android/i.test(ua)) {
    return 'android';
  }
  return 'desktop';
}

/**
 * Returns true when running in Safari on iOS (as opposed to Chrome, Firefox, Edge, etc. on iOS).
 */
export function isIosSafari(ua: string, maxTouchPoints = 0, platform = ''): boolean {
  if (detectInstallPlatform(ua, maxTouchPoints, platform) !== 'ios') return false;
  return !/CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo/i.test(ua);
}

/**
 * Returns true if the install banner was recently dismissed or the app was already installed.
 */
export function isInstallDismissed(storage: Pick<Storage, 'getItem'> | null | undefined, now = Date.now()): boolean {
  if (!storage) return false;
  try {
    const raw = storage.getItem(INSTALL_DISMISS_KEY);
    if (!raw) return false;
    if (raw === 'installed') return true;
    const ts = Number(raw);
    return Number.isFinite(ts) && now - ts < INSTALL_DISMISS_TTL_MS;
  } catch {
    return false;
  }
}

export function recordInstallDismissed(storage: Pick<Storage, 'setItem'> | null | undefined, now = Date.now()): void {
  if (!storage) return;
  try {
    storage.setItem(INSTALL_DISMISS_KEY, String(now));
  } catch {
    /* ignore storage quota / privacy mode errors */
  }
}

export function recordAppInstalled(storage: Pick<Storage, 'setItem'> | null | undefined): void {
  if (!storage) return;
  try {
    storage.setItem(INSTALL_DISMISS_KEY, 'installed');
  } catch {
    /* ignore */
  }
}
