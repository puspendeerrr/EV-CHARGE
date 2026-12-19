import { PlusSquare, RefreshCw, Share, Smartphone, X } from 'lucide-react';
import { usePwa } from '../../context/PwaContext';
import { Button } from '../ui/Button';

export function PwaPrompts() {
  const {
    needRefresh,
    offlineReady,
    isUpdating,
    applyUpdate,
    dismissUpdate,
    dismissOfflineReady,
    iosGuideOpen,
    setIosGuideOpen,
  } = usePwa();

  return (
    <>
      {needRefresh ? (
        <div
          role="region"
          aria-label="Application update available"
          className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-md rounded-xl border border-emerald-200 bg-white p-4 shadow-lg sm:inset-x-auto sm:right-5 sm:bottom-5 sm:w-96"
          style={{
            marginBottom: 'env(safe-area-inset-bottom, 0px)',
          }}
        >
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-slate-900">
                Update available
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                A newer version of VoltShare India is ready. Refresh cleanly
                without signing out.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  onClick={() => void applyUpdate()}
                  isLoading={isUpdating}
                >
                  Update
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={dismissUpdate}
                  disabled={isUpdating}
                >
                  Later
                </Button>
              </div>
            </div>
            <button
              type="button"
              onClick={dismissUpdate}
              aria-label="Dismiss update notification"
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}

      {!needRefresh && offlineReady ? (
        <div
          role="status"
          className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-3.5 shadow-md sm:inset-x-auto sm:right-5 sm:bottom-5 sm:w-96"
          style={{
            marginBottom: 'env(safe-area-inset-bottom, 0px)',
          }}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-slate-900">
                App shell ready for offline fallback
              </p>
              <p className="mt-0.5 text-xs text-slate-600">
                Static app files are cached. Live chargers and bookings still
                require internet access.
              </p>
            </div>
            <button
              type="button"
              onClick={dismissOfflineReady}
              aria-label="Dismiss offline ready notification"
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}

      {iosGuideOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-install-title"
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/45 p-4 sm:items-center"
        >
          <div
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-xl sm:p-6"
            style={{
              marginBottom: 'env(safe-area-inset-bottom, 0px)',
            }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-700 text-white">
                  <Smartphone className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h2
                    id="ios-install-title"
                    className="text-base font-semibold text-slate-900"
                  >
                    Install VoltShare on iPhone &amp; iPad
                  </h2>
                  <p className="text-xs text-slate-500">
                    Safari requires adding manually to your Home Screen
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIosGuideOpen(false)}
                aria-label="Close installation instructions"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <ol className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
              <li className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-xs font-semibold text-white">
                  1
                </span>
                <span>
                  Tap the{' '}
                  <span className="inline-flex items-center gap-1 font-medium text-slate-900">
                    <Share className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                    Share
                  </span>{' '}
                  button in Safari&apos;s toolbar.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-xs font-semibold text-white">
                  2
                </span>
                <span>
                  Scroll down and tap{' '}
                  <span className="inline-flex items-center gap-1 font-medium text-slate-900">
                    <PlusSquare className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                    Add to Home Screen
                  </span>
                  .
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-xs font-semibold text-white">
                  3
                </span>
                <span>
                  Tap <strong className="text-slate-900">Add</strong> in the top
                  corner to launch VoltShare India in full-screen app mode.
                </span>
              </li>
            </ol>

            <div className="mt-4 flex justify-end">
              <Button size="sm" onClick={() => setIosGuideOpen(false)}>
                Got it
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
