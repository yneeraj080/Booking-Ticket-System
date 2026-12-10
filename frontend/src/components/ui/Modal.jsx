import { X } from 'lucide-react';
import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Keeps Tab / Shift+Tab cycling inside the dialog. */
function trapFocus(event, container) {
  const focusable = [...container.querySelectorAll(FOCUSABLE)];
  if (focusable.length === 0) return;
  const first = focusable[0];
  const last = focusable.at(-1);
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

const SIZES = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl' };

/**
 * Accessible modal dialog: rendered in a portal over a dimmed backdrop, focus moves
 * inside and is trapped there, Escape or a backdrop click closes it, and focus returns
 * to whatever opened it. Render it conditionally; mounting opens it.
 */
export function Modal({ title, description, onClose, footer, size = 'md', role = 'dialog', children }) {
  const titleId = useId();
  const descriptionId = useId();
  const panelRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const panel = panelRef.current;
    const opener = document.activeElement;
    (panel.querySelector(FOCUSABLE) ?? panel).focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onCloseRef.current();
      else if (event.key === 'Tab') trapFocus(event, panel);
    };
    document.addEventListener('keydown', handleKeyDown);
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden'; // No background scrolling while open.

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = overflow;
      opener?.focus?.();
    };
  }, []);

  return createPortal(
    <div
      className="fixed inset-0 z-40 flex items-end justify-center bg-on-surface/45 p-0 animate-backdrop-enter sm:items-center sm:p-4"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div
        ref={panelRef}
        role={role}
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        className={`flex max-h-[92vh] w-full ${SIZES[size]} animate-surface-enter flex-col overflow-hidden rounded-t-2xl bg-surface shadow-modal sm:rounded-2xl`}
      >
        <header className="flex items-start justify-between gap-4 border-b border-outline-variant px-6 py-5">
          <div className="flex flex-col gap-1">
            <h2 id={titleId} className="text-title-lg font-semibold">
              {title}
            </h2>
            {description && (
              <p id={descriptionId} className="text-body-md text-on-surface-muted">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-on-surface-muted hover:bg-surface-container"
            aria-label="Close"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </header>
        <div className="flex flex-col gap-5 overflow-y-auto px-6 py-5">{children}</div>
        {footer && (
          <footer className="flex flex-col-reverse gap-3 border-t border-outline-variant bg-surface-background/60 px-6 py-4 sm:flex-row sm:justify-end">
            {footer}
          </footer>
        )}
      </div>
    </div>,
    document.body,
  );
}
