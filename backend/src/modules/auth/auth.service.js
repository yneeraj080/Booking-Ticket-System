import bcrypt from 'bcryptjs';
import { config } from '../../config.js';
import { ConflictError, UnauthorizedError } from '../../errors.js';
import { isUniqueViolation } from '../../lib/prismaErrors.js';
import { signToken } from '../../lib/tokens.js';
import { toPublicUser } from './user.presenter.js';

export function createAuthService({ prisma }) {
  async function register({ name, email, password }) {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) throw new ConflictError('Email is already registered');

    const passwordHash = await bcrypt.hash(password, config.bcryptRounds);

    try {
      const user = await prisma.user.create({
        data: { name, email, passwordHash, role: 'USER' },
      });
      return { user: toPublicUser(user), token: signToken(user) };
    } catch (error) {
      if (isUniqueViolation(error)) throw new ConflictError('Email is already registered');
      throw error;
    }
  }

  async function login({ email, password }) {
    const user = await prisma.user.findUnique({ where: { email } });

    const passwordMatches = user ? await bcrypt.compare(password, user.passwordHash) : false;
    if (!passwordMatches) throw new UnauthorizedError('Invalid email or password');

    return { user: toPublicUser(user), token: signToken(user) };
  }

  return { register, login };
}
