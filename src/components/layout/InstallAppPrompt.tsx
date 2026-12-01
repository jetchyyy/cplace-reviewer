import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, PlusSquare, Share, Smartphone, X } from 'lucide-react';
import { Button } from '../common/Button';
import { useInstallPrompt } from '../../hooks/useInstallPrompt';

interface IosInstallModalProps {
  open: boolean;
  isSafariOnIos: boolean;
  onClose: () => void;
}

/** Step-by-step instructions for adding CEEPA to the iOS home screen. */
export const IosInstallModal: React.FC<IosInstallModalProps> = ({ open, isSafariOnIos, onClose }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-[2px]"
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            initial={{ y: 32, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 32, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="relative w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6 pb-[calc(env(safe-area-inset-bottom)+1.5rem)] sm:p-7"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close install instructions"
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <img
                src="/icons/icon-192.png"
                alt="CEEPA app icon"
                width={44}
                height={44}
                className="w-11 h-11 rounded-xl border border-slate-200 dark:border-slate-700 shrink-0"
              />
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400">
                  iPhone &amp; iPad
                </p>
                <h2 id="ios-install-title" className="font-display font-extrabold text-xl text-slate-900 dark:text-slate-50">
                  Install CEEPA as an app
                </h2>
              </div>
            </div>

            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Add CEEPA to your home screen for full-screen study and quick offline access.
            </p>

            <ol className="mt-5 space-y-3.5 text-sm text-slate-700 dark:text-slate-200">
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                  1
                </span>
                <span className="leading-snug">
                  Tap the{' '}
                  <span className="inline-flex items-center gap-1 font-semibold text-slate-900 dark:text-white">
                    <Share className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden />
                    Share
                  </span>{' '}
                  button in {isSafariOnIos ? 'Safari’s toolbar (bottom on iPhone, top-right on iPad)' : 'your browser’s address bar'}.
                </span>
              </li>

              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                  2
                </span>
                <span className="leading-snug">
                  Scroll down and tap{' '}
                  <span className="inline-flex items-center gap-1 font-semibold text-slate-900 dark:text-white">
                    <PlusSquare className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden />
                    Add to Home Screen
                  </span>
                  .
                </span>
              </li>

              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                  3
                </span>
                <span className="leading-snug">
                  Tap <span className="font-semibold text-slate-900 dark:text-white">Add</span> in the top-right corner, then open <span className="font-semibold text-slate-900 dark:text-white">CEEPA</span> from your home screen.
                </span>
              </li>
            </ol>

            {!isSafariOnIos && (
              <p className="mt-4 rounded-xl bg-slate-100 dark:bg-slate-800/80 px-3.5 py-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Tip: If you don&rsquo;t see <strong>Add to Home Screen</strong> in this browser, open this page in <strong>Safari</strong> and follow the steps above.
              </p>
            )}

            <div className="mt-6">
              <Button variant="primary" size="md" fullWidth onClick={onClose}>
                Got it
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

const QUIET_ROUTES = ['/quiz', '/mock-exam'];

/**
 * Floating PWA install prompt for Android/Chromium (native install prompt)
 * and iOS (step-by-step Add to Home Screen instructions).
 */
export const InstallAppPrompt: React.FC = () => {
  const { pathname } = useLocation();
  const {
    platform,
    isSafariOnIos,
    canNativeInstall,
    shouldShowBanner,
    promptNativeInstall,
    dismiss,
  } = useInstallPrompt();

  const [iosGuideOpen, setIosGuideOpen] = useState(false);

  const hiddenForRoute = QUIET_ROUTES.some((r) => pathname.startsWith(r));
  const showFloatingBanner = shouldShowBanner && !hiddenForRoute && !iosGuideOpen;

  const handleAction = async () => {
    if (canNativeInstall) {
      await promptNativeInstall();
      return;
    }
    if (platform === 'ios') {
      setIosGuideOpen(true);
    }
  };

  return (
    <>
      <AnimatePresence>
        {showFloatingBanner && (
          <motion.aside
            aria-label="Install CEEPA app"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.2 }}
            className="fixed z-40 left-4 right-4 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] md:left-auto md:right-6 md:bottom-6 md:w-96 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl p-4"
          >
            <div className="flex items-start gap-3">
              <img
                src="/icons/icon-192.png"
                alt="CEEPA"
                width={44}
                height={44}
                className="w-11 h-11 rounded-xl border border-slate-100 dark:border-slate-800 shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-display font-bold text-sm text-slate-900 dark:text-slate-50 leading-snug">
                    Install CEEPA as an app
                  </p>
                  <button
                    type="button"
                    onClick={dismiss}
                    aria-label="Dismiss install prompt"
                    className="p-1 -m-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                  {platform === 'ios'
                    ? 'Add to your iPhone or iPad home screen for full-screen, offline-ready review.'
                    : 'Get faster, full-screen access right from your home screen.'}
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <Button
                    type="button"
                    variant="accent"
                    size="sm"
                    onClick={handleAction}
                    className="gap-1.5"
                  >
                    {canNativeInstall ? (
                      <>
                        <Download className="w-3.5 h-3.5" />
                        Install app
                      </>
                    ) : (
                      <>
                        <Smartphone className="w-3.5 h-3.5" />
                        How to install
                      </>
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={dismiss}
                  >
                    Not now
                  </Button>
                </div>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      <IosInstallModal
        open={iosGuideOpen}
        isSafariOnIos={isSafariOnIos}
        onClose={() => {
          setIosGuideOpen(false);
          dismiss();
        }}
      />
    </>
  );
};

export default InstallAppPrompt;
