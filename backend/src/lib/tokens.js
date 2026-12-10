import jwt from 'jsonwebtoken';
import { config } from '../config.js';

/**
 * Issues a signed JWT for a user. The subject is the user ID; the role is
 * included so authorisation checks need no extra database round trip.
 */
export function signToken(user) {
  return jwt.sign({ role: user.role }, config.jwtSecret, {
    subject: String(user.id),
    expiresIn: config.jwtExpiresIn,
  });
}

/** Returns the decoded payload, or throws if the token is malformed, tampered with or expired. */
export function verifyToken(token) {
  return jwt.verify(token, config.jwtSecret);
}
