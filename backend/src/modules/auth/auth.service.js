import bcrypt from 'bcryptjs';
import { config } from '../../config.js';
import { ConflictError, UnauthorizedError } from '../../errors.js';
import { isUniqueViolation } from '../../lib/prismaErrors.js';
import { signToken } from '../../lib/tokens.js';

/** The subset of a user record that is safe to send to clients. */
export function toPublicUser(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

/** Registration and login business logic. */
export function createAuthService({ prisma }) {
  async function register({ name, email, password }) {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) throw new ConflictError('Email is already registered');

    const passwordHash = await bcrypt.hash(password, config.bcryptRounds);

    try {
      // Self-registration always creates a regular user; admins are seeded.
      const user = await prisma.user.create({
        data: { name, email, passwordHash, role: 'USER' },
      });
      return { user: toPublicUser(user), token: signToken(user) };
    } catch (error) {
      // Two simultaneous sign-ups with the same email: the DB constraint wins.
      if (isUniqueViolation(error)) throw new ConflictError('Email is already registered');
      throw error;
    }
  }

  async function login({ email, password }) {
    const user = await prisma.user.findUnique({ where: { email } });

    // Same error for "no such user" and "wrong password" so emails cannot be probed.
    const passwordMatches = user ? await bcrypt.compare(password, user.passwordHash) : false;
    if (!passwordMatches) throw new UnauthorizedError('Invalid email or password');

    return { user: toPublicUser(user), token: signToken(user) };
  }

  return { register, login };
}
