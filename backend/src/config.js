/**
 * Central place for runtime configuration read from environment variables.
 * Everything else imports from here instead of touching `process.env` directly.
 */
const DEV_JWT_SECRET = 'dev-only-secret-change-me';

export const config = {
  env: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 4000),
  // `||` (not `??`) so an empty JWT_SECRET= also counts as unset.
  jwtSecret: process.env.JWT_SECRET || DEV_JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '1d',
  // Cost factor for password hashing; the test suite lowers it for speed.
  bcryptRounds: Number(process.env.BCRYPT_ROUNDS ?? 10),
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
};

/** Fail fast instead of running production with a guessable signing key. */
export function assertProductionConfig() {
  if (config.env === 'production' && config.jwtSecret === DEV_JWT_SECRET) {
    throw new Error('JWT_SECRET must be set in production');
  }
}
