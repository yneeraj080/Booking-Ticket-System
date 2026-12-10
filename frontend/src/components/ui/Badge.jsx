const TONES = {
  neutral: 'bg-surface-container text-on-surface-muted',
  primary: 'bg-primary-container text-on-primary-container',
  success: 'bg-success-container text-on-success-container',
  warning: 'bg-warning-container text-on-warning-container',
  error: 'bg-error-container text-on-error-container',
};

/** Small pill label. Pass `tone` for status colours or `className` for custom (category) colours. */
export function Badge({ tone = 'neutral', className, children }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-label-md font-semibold whitespace-nowrap ${
        className ?? TONES[tone]
      }`}
    >
      {children}
    </span>
  );
}
