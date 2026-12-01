import { describe, it, expect } from 'vitest';
import {
  INSTALL_DISMISS_KEY,
  INSTALL_DISMISS_TTL_MS,
  detectInstallPlatform,
  isInstallDismissed,
  isIosSafari,
  isStandaloneMode,
  recordAppInstalled,
  recordInstallDismissed,
} from './pwaInstall';

describe('detectInstallPlatform', () => {
  it('detects iPhone and iPad user agents as ios', () => {
    expect(detectInstallPlatform('Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X)')).toBe('ios');
    expect(detectInstallPlatform('Mozilla/5.0 (iPad; CPU OS 17_4 like Mac OS X)')).toBe('ios');
  });

  it('detects iPadOS desktop-mode Safari via MacIntel + touch points', () => {
    expect(detectInstallPlatform('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 5, 'MacIntel')).toBe('ios');
    expect(detectInstallPlatform('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 0, 'MacIntel')).toBe('desktop');
  });

  it('detects Android user agents', () => {
    expect(detectInstallPlatform('Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/124.0')).toBe('android');
  });

  it('falls back to desktop for other user agents', () => {
    expect(detectInstallPlatform('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/124.0')).toBe('desktop');
  });
});

describe('isIosSafari', () => {
  it('returns true for iOS Safari and false for Chrome/Firefox/Edge on iOS', () => {
    expect(isIosSafari('Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 Version/17.4 Mobile/15E148 Safari/604.1')).toBe(true);
    expect(isIosSafari('Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) CriOS/124.0.6367.88 Mobile/15E148 Safari/604.1')).toBe(false);
    expect(isIosSafari('Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) FxiOS/125.0 Mobile/15E148 Safari/605.1.15')).toBe(false);
    expect(isIosSafari('Mozilla/5.0 (Linux; Android 14; Pixel 8)')).toBe(false);
  });
});

describe('isStandaloneMode', () => {
  it('detects display-mode standalone, navigator.standalone, and android-app referrer', () => {
    expect(isStandaloneMode(undefined)).toBe(false);
    expect(
      isStandaloneMode({
        matchMedia: () => ({ matches: true }) as MediaQueryList,
        navigator: {} as Navigator,
        document: { referrer: '' } as Document,
      } as unknown as Window),
    ).toBe(true);
    expect(
      isStandaloneMode({
        matchMedia: () => ({ matches: false }) as MediaQueryList,
        navigator: { standalone: true } as unknown as Navigator,
        document: { referrer: '' } as Document,
      } as unknown as Window),
    ).toBe(true);
    expect(
      isStandaloneMode({
        matchMedia: () => ({ matches: false }) as MediaQueryList,
        navigator: {} as Navigator,
        document: { referrer: 'android-app://com.example.ceepa' } as Document,
      } as unknown as Window),
    ).toBe(true);
    expect(
      isStandaloneMode({
        matchMedia: () => ({ matches: false }) as MediaQueryList,
        navigator: {} as Navigator,
        document: { referrer: 'https://google.com' } as Document,
      } as unknown as Window),
    ).toBe(false);
  });
});

describe('install dismissal persistence', () => {
  function makeStorage() {
    const map = new Map<string, string>();
    return {
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => {
        map.set(k, v);
      },
    };
  }

  it('respects the 7-day dismissal cooldown and permanent installed marker', () => {
    const storage = makeStorage();
    const t0 = 1_700_000_000_000;
    expect(isInstallDismissed(storage, t0)).toBe(false);

    recordInstallDismissed(storage, t0);
    expect(storage.getItem(INSTALL_DISMISS_KEY)).toBe(String(t0));
    expect(isInstallDismissed(storage, t0 + 1000)).toBe(true);
    expect(isInstallDismissed(storage, t0 + INSTALL_DISMISS_TTL_MS)).toBe(false);

    recordAppInstalled(storage);
    expect(isInstallDismissed(storage, t0 + INSTALL_DISMISS_TTL_MS * 100)).toBe(true);
  });
});
