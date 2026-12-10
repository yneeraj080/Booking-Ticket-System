import { afterEach, describe, expect, it, vi } from 'vitest';

/** config.js reads the environment at import time, so re-import it per scenario. */
async function loadConfig(env) {
  vi.resetModules();
  for (const [key, value] of Object.entries(env)) vi.stubEnv(key, value);
  return import('../../src/config.js');
}

afterEach(() => vi.unstubAllEnvs());

describe('assertProductionConfig', () => {
  it('refuses to start in production with the default JWT secret', async () => {
    const { assertProductionConfig } = await loadConfig({ NODE_ENV: 'production', JWT_SECRET: '' });

    expect(() => assertProductionConfig()).toThrow('JWT_SECRET must be set in production');
  });

  it('accepts production when a real secret is configured', async () => {
    const { assertProductionConfig } = await loadConfig({
      NODE_ENV: 'production',
      JWT_SECRET: 'a-long-random-secret',
    });

    expect(() => assertProductionConfig()).not.toThrow();
  });
});
