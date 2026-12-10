import { CircleAlert, Info } from 'lucide-react';

const TONES = {
  error: { icon: CircleAlert, role: 'alert', className: 'border-error/30 bg-error-container text-on-error-container' },
  info: { icon: Info, role: 'status', className: 'border-primary/20 bg-primary-container text-on-primary-container' },
};

/** Inline message banner. Errors use role="alert" so they are announced immediately. */
export function Alert({ tone = 'error', children, className = '' }) {
  const { icon: Icon, role, className: toneClass } = TONES[tone];
  return (
    <div role={role} className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-body-md ${toneClass} ${className}`}>
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <div>{children}</div>
    </div>
  );
}
