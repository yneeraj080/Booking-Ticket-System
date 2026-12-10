import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Unmount rendered trees and forget any saved session between tests.
afterEach(() => {
  cleanup();
  localStorage.clear();
});
