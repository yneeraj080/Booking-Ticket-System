import bcrypt from 'bcryptjs';
import { signToken } from '../../src/lib/tokens.js';
import { prisma } from './db.js';

let userCounter = 0;

/**
 * Inserts a user straight into the database and returns it with a valid token.
 * Admins cannot self-register, so this is how tests obtain an admin.
 */
export async function createUser({ role = 'USER', name, email, password = 'Password123' } = {}) {
  userCounter += 1;
  const user = await prisma.user.create({
    data: {
      name: name ?? `Test ${role.toLowerCase()} ${userCounter}`,
      email: email ?? `${role.toLowerCase()}${userCounter}@example.com`,
      passwordHash: await bcrypt.hash(password, 4),
      role,
    },
  });
  const token = signToken(user);
  return { user, token, auth: `Bearer ${token}` };
}

export const createAdmin = (options = {}) => createUser({ ...options, role: 'ADMIN' });
