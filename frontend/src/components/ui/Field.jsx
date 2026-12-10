import { useId } from 'react';

export const inputClass =
  'w-full rounded-xl border border-outline bg-surface px-3.5 py-2.5 text-body-md text-on-surface ' +
  'placeholder:text-on-surface-muted transition-colors focus:border-primary focus:outline-none ' +
  'focus:ring-2 focus:ring-primary/20 aria-[invalid=true]:border-error aria-[invalid=true]:focus:ring-error/20';

/**
 * Label + control + hint/error, wired up for screen readers: the control gets
 * aria-invalid and aria-describedby pointing at whichever message is shown.
 */
function FieldShell({ label, hint, error, className = '', children }) {
  const id = useId();
  const messageId = `${id}-message`;
  const message = error || hint;

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="text-label-md font-semibold text-on-surface">
        {label}
      </label>
      {children({
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': message ? messageId : undefined,
      })}
      {message && (
        <p id={messageId} className={`text-label-md ${error ? 'text-error' : 'text-on-surface-muted'}`}>
          {message}
        </p>
      )}
    </div>
  );
}

export function TextField({ label, hint, error, className, inputClassName = '', ...inputProps }) {
  return (
    <FieldShell label={label} hint={hint} error={error} className={className}>
      {(a11y) => <input className={`${inputClass} ${inputClassName}`} {...a11y} {...inputProps} />}
    </FieldShell>
  );
}

export function SelectField({ label, hint, error, className, children, ...selectProps }) {
  return (
    <FieldShell label={label} hint={hint} error={error} className={className}>
      {(a11y) => (
        <select className={inputClass} {...a11y} {...selectProps}>
          {children}
        </select>
      )}
    </FieldShell>
  );
}

export function TextAreaField({ label, hint, error, className, ...textareaProps }) {
  return (
    <FieldShell label={label} hint={hint} error={error} className={className}>
      {(a11y) => <textarea className={`${inputClass} min-h-24 resize-y`} {...a11y} {...textareaProps} />}
    </FieldShell>
  );
}
