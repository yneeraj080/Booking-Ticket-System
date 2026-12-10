import { CircleAlert, CircleCheck, X } from 'lucide-react';
import { createContext, useCallback, useContext, useState } from 'react';

const ToastContext = createContext(null);
let nextId = 0;

const TONES = {
  success: { icon: CircleCheck, className: 'text-success' },
  error: { icon: CircleAlert, className: 'text-error' },
};

/** Small, auto-dismissing notifications in the bottom-right corner, announced to screen readers. */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => setToasts((current) => current.filter((t) => t.id !== id)), []);

  const showToast = useCallback(
    (message, { tone = 'success', duration = 4000 } = {}) => {
      nextId += 1;
      const id = nextId;
      setToasts((current) => [...current, { id, message, tone }]);
      setTimeout(() => dismiss(id), duration);
    },
    [dismiss],
  );

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col items-end gap-2 sm:left-auto"
      >
        {toasts.map(({ id, message, tone }) => {
          const { icon: Icon, className } = TONES[tone] ?? TONES.success;
          return (
            <div
              key={id}
              className="pointer-events-auto flex w-full max-w-sm animate-toast-enter items-start gap-3 rounded-2xl border border-outline-variant bg-surface p-4 shadow-modal"
            >
              <Icon className={`mt-0.5 size-5 shrink-0 ${className}`} aria-hidden="true" />
              <p className="flex-1 text-body-md font-medium">{message}</p>
              <button
                type="button"
                onClick={() => dismiss(id)}
                className="rounded-md p-0.5 text-on-surface-muted hover:bg-surface-container"
                aria-label="Dismiss notification"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

/** Returns `showToast(message, { tone: 'success' | 'error' })`. */
export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside <ToastProvider>');
  return context;
}
