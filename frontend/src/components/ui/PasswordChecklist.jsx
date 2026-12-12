import { Check, Circle } from 'lucide-react';
import { PASSWORD_RULES } from '../../utils/password.js';

export function PasswordChecklist({ password }) {
  return (
    <ul aria-label="Password requirements" className="grid gap-1 sm:grid-cols-2">
      {PASSWORD_RULES.map(({ id, label, test }) => {
        const met = test(password);
        const Icon = met ? Check : Circle;
        return (
          <li
            key={id}
            data-met={met}
            className={`flex items-center gap-1.5 text-label-md transition-colors ${
              met ? 'text-success' : 'text-on-surface-muted'
            }`}
          >
            <Icon className={met ? 'size-3.5' : 'size-3'} strokeWidth={met ? 3 : 2} aria-hidden="true" />
            {label}
            <span className="sr-only">{met ? '(done)' : '(missing)'}</span>
          </li>
        );
      })}
    </ul>
  );
}
