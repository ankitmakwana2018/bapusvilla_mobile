import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '@/hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
  className?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  compact = false,
  className = '',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;

  const isAndroidBrowser =
    typeof navigator !== 'undefined' && /android/i.test(navigator.userAgent);

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  if (!isInstallable && !isIOS && !isAndroidBrowser && compact) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl bg-[#1A3B30] px-4 py-2 text-xs font-semibold text-[#FCFBF8] transition-all hover:bg-[#265041] active:scale-[0.98] whitespace-nowrap shrink-0 dark:bg-[#D4653E] dark:hover:bg-[#B9512D] ${className}`}
      >
        <Download className="h-3.5 w-3.5" />
        <span>{compact ? 'Install App' : isIOS ? 'Install on iPhone' : 'Install Android App'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-[80] flex items-end justify-center bg-black/50 p-0 backdrop-blur-xs md:items-center md:p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="animate-sheet-up w-full max-w-md rounded-t-3xl bg-[#FCFBF8] p-6 pb-8 shadow-2xl md:rounded-3xl dark:bg-[#13241E]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-[#D8D0C2] md:hidden dark:bg-[#2C463B]" />
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F4F0E8] text-[#1A3B30] dark:bg-[#1D352C] dark:text-[#D8B46C]">
                  <Smartphone className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-serif text-xl font-semibold text-[#172722] dark:text-[#F4EFE6]">
                    {isIOS ? 'Add to Home Screen' : 'Install BapusVilla App'}
                  </h3>
                  <p className="text-xs text-[#5B6963] dark:text-[#A4B3AC]">
                    Launch full-screen with offline access & live sync
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F4F0E8] text-[#172722] dark:bg-[#1D352C] dark:text-[#F4EFE6]"
                aria-label="Close install instructions"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-5 space-y-3 text-sm text-[#394842] dark:text-[#CBD5D0]">
                <li className="flex gap-3">
                  <span className="font-semibold tabular-nums text-[#D4653E]">1.</span>
                  <span>Tap the Share icon in Safari at the bottom of your screen.</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-semibold tabular-nums text-[#D4653E]">2.</span>
                  <span>Scroll down and select Add to Home Screen.</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-semibold tabular-nums text-[#D4653E]">3.</span>
                  <span>Tap Add to launch BapusVilla like a native app.</span>
                </li>
              </ol>
            ) : (
              <ol className="mt-5 space-y-3 text-sm text-[#394842] dark:text-[#CBD5D0]">
                <li className="flex gap-3">
                  <span className="font-semibold tabular-nums text-[#D4653E]">1.</span>
                  <span>Open Chrome menu (three dots) in the top-right corner.</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-semibold tabular-nums text-[#D4653E]">2.</span>
                  <span>Tap Install app or Add to Home screen.</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-semibold tabular-nums text-[#D4653E]">3.</span>
                  <span>Sign in once — your account and bookings stay synced with the website.</span>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-6 h-12 w-full rounded-xl bg-[#1A3B30] text-sm font-semibold text-[#FCFBF8] transition-colors hover:bg-[#265041] dark:bg-[#D4653E]"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};
