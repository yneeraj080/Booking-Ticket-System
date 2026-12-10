/** Connection string for the throwaway test database (override with TEST_DATABASE_URL). */
export const TEST_DATABASE_URL =
  process.env.TEST_DATABASE_URL ??
  'postgresql://ticketing:ticketing@localhost:5433/ticketing_test?schema=public';
