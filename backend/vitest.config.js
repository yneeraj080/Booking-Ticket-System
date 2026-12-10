import { defineConfig } from 'vitest/config';
import { TEST_DATABASE_URL } from './tests/testDatabaseUrl.js';

// Tests run against a real PostgreSQL database (never the dev one).
export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.js'],
    globalSetup: ['tests/globalSetup.js'],
    env: {
      NODE_ENV: 'test',
      DATABASE_URL: TEST_DATABASE_URL,
      JWT_SECRET: 'test-secret',
      BCRYPT_ROUNDS: '4',
    },
    // Test files share one database, so run them one at a time.
    fileParallelism: false,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.js'],
      exclude: ['src/server.js'],
      reporter: ['text', 'html', 'json-summary'],
    },
  },
});
