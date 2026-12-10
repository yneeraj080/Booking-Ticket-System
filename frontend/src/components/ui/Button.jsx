import { LoaderCircle } from 'lucide-react';

const VARIANTS = {
  primary:
    'bg-primary text-on-primary hover:bg-primary-hover disabled:bg-surface-container-high disabled:text-on-surface-muted',
  secondary: 'border border-outline bg-surface text-on-surface hover:bg-surface-container',
  ghost: 'text-primary hover:bg-primary-container',
  danger: 'bg-error text-white hover:bg-red-700',
  'danger-outline': 'border border-error/60 bg-surface text-error hover:bg-error-container',
};

const SIZES = {
  sm: 'px-3 py-1.5 text-label-lg',
  md: 'px-4 py-2.5 text-label-lg',
  icon: 'p-2',
};

/** The app's one button. `loading` disables it and shows a spinner. */
export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  type = 'button',
  className = '',
  disabled,
  children,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors duration-150 disabled:cursor-not-allowed ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...props}
    >
      {loading && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
