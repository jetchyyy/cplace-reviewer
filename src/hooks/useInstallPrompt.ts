import { useCallback, useEffect, useState } from 'react';
import {
  BeforeInstallPromptEvent,
  InstallPlatform,
  detectInstallPlatform,
  isInstallDismissed,
  isIosSafari,
  isStandaloneMode,
  recordAppInstalled,
  recordInstallDismissed,
} from '../lib/pwaInstall';

let deferredPrompt: BeforeInstallPromptEvent | null = null;
let installedViaEvent = false;
const subscribers = new Set<() => void>();

function notifySubscribers() {
  subscribers.forEach((fn) => fn());
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e as BeforeInstallPromptEvent;
    notifySubscribers();
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    installedViaEvent = true;
    recordAppInstalled(window.localStorage);
    notifySubscribers();
  });
}

export interface InstallPromptState {
  isInstalled: boolean;
  platform: InstallPlatform;
  isSafariOnIos: boolean;
  canNativeInstall: boolean;
  shouldShowBanner: boolean;
  promptNativeInstall: () => Promise<'accepted' | 'dismissed' | 'unavailable'>;
  dismiss: () => void;
}

export function useInstallPrompt(): InstallPromptState {
  const [, setTick] = useState(0);
  const [dismissed, setDismissed] = useState(() =>
    typeof window !== 'undefined' ? isInstallDismissed(window.localStorage) : false,
  );

  useEffect(() => {
    const update = () => setTick((t) => t + 1);
    subscribers.add(update);
    return () => {
      subscribers.delete(update);
    };
  }, []);

  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const maxTouchPoints = typeof navigator !== 'undefined' ? navigator.maxTouchPoints : 0;
  const navPlatform = typeof navigator !== 'undefined' ? navigator.platform : '';

  const platform = detectInstallPlatform(ua, maxTouchPoints, navPlatform);
  const isSafariOnIos = isIosSafari(ua, maxTouchPoints, navPlatform);
  const isInstalled = installedViaEvent || isStandaloneMode();
  const canNativeInstall = deferredPrompt !== null;

  const dismiss = useCallback(() => {
    if (typeof window !== 'undefined') {
      recordInstallDismissed(window.localStorage);
    }
    setDismissed(true);
  }, []);

  const promptNativeInstall = useCallback(async (): Promise<'accepted' | 'dismissed' | 'unavailable'> => {
    if (!deferredPrompt) return 'unavailable';
    const promptEvent = deferredPrompt;
    deferredPrompt = null;
    notifySubscribers();
    try {
      await promptEvent.prompt();
      const { outcome } = await promptEvent.userChoice;
      if (outcome === 'accepted') {
        installedViaEvent = true;
        if (typeof window !== 'undefined') {
          recordAppInstalled(window.localStorage);
        }
        notifySubscribers();
        return 'accepted';
      }
      dismiss();
      return 'dismissed';
    } catch {
      return 'unavailable';
    }
  }, [dismiss]);

  const shouldShowBanner = !isInstalled && !dismissed && (canNativeInstall || platform === 'ios');

  return {
    isInstalled,
    platform,
    isSafariOnIos,
    canNativeInstall,
    shouldShowBanner,
    promptNativeInstall,
    dismiss,
  };
}
