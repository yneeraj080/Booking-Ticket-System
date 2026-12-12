export const PASSWORD_RULES = [
  { id: 'length', label: 'At least 8 characters', test: (value) => value.length >= 8 },
  { id: 'lower', label: 'A lowercase letter (a–z)', test: (value) => /[a-z]/.test(value) },
  { id: 'upper', label: 'An uppercase letter (A–Z)', test: (value) => /[A-Z]/.test(value) },
  { id: 'number', label: 'A number (0–9)', test: (value) => /[0-9]/.test(value) },
  { id: 'symbol', label: 'A symbol (e.g. ! @ # $ -)', test: (value) => /[^A-Za-z0-9]/.test(value) },
];

export const isStrongPassword = (value) => PASSWORD_RULES.every((rule) => rule.test(value));

export const WEAK_PASSWORD_MESSAGE = 'Use at least 8 characters with a lowercase and uppercase letter, a number and a symbol';
