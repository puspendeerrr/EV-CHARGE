import { useEffect, useState } from 'react';
import { CheckCircle2, Info, X, XCircle } from 'lucide-react';

type ToastVariant = 'success' | 'error' | 'info';

interface ToastItem {
  id: number;
  message: string;
  variant: ToastVariant;
}

const TOAST_EVENT = 'voltshare:toast';
let nextToastId = 1;

export function showToast(
  message: string,
  variant: ToastVariant = 'success'
): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent<ToastItem>(TOAST_EVENT, {
      detail: { id: nextToastId++, message, variant },
    })
  );
}

const variantClasses: Record<ToastVariant, string> = {
  success: 'border-emerald-200 bg-white text-slate-900',
  error: 'border-red-200 bg-white text-slate-900',
  info: 'border-slate-200 bg-white text-slate-900',
};

export function ToastViewport() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    function handleToast(event: Event) {
      const detail = (event as CustomEvent<ToastItem>).detail;
      if (!detail) return;
      setToasts((prev) => [...prev.slice(-2), detail]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== detail.id));
      }, 4000);
    }

    window.addEventListener(TOAST_EVENT, handleToast);
    return () => {
      window.removeEventListener(TOAST_EVENT, handleToast);
    };
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className={`pointer-events-auto flex items-start gap-2.5 rounded-xl border p-3.5 text-sm shadow-lg ${variantClasses[toast.variant]}`}
        >
          {toast.variant === 'success' ? (
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
              aria-hidden="true"
            />
          ) : toast.variant === 'error' ? (
            <XCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
              aria-hidden="true"
            />
          ) : (
            <Info
              className="mt-0.5 h-4 w-4 shrink-0 text-slate-600"
              aria-hidden="true"
            />
          )}
          <p className="flex-1 text-xs leading-relaxed text-slate-800">
            {toast.message}
          </p>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() =>
              setToasts((prev) => prev.filter((item) => item.id !== toast.id))
            }
            className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
}
