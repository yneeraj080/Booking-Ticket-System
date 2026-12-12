import bcrypt from 'bcryptjs';
import { config } from '../../config.js';
import { ConflictError, ValidationError } from '../../errors.js';
import { isUniqueViolation } from '../../lib/prismaErrors.js';
import { toPublicUser } from '../auth/user.presenter.js';

export function createUsersService({ prisma }) {
  async function updateProfile(userId, changes) {
    if (changes.email) {
      const owner = await prisma.user.findUnique({ where: { email: changes.email } });
      if (owner && owner.id !== userId) throw new ConflictError('Email is already registered');
    }

    try {
      const user = await prisma.user.update({ where: { id: userId }, data: changes });
      return toPublicUser(user);
    } catch (error) {
      if (isUniqueViolation(error)) throw new ConflictError('Email is already registered');
      throw error;
    }
  }

  async function changePassword(userId, { currentPassword, newPassword }) {
    const user = await prisma.user.findUnique({ where: { id: userId } });

    if (!(await bcrypt.compare(currentPassword, user.passwordHash))) {
      throw new ValidationError('Validation failed', [
        { field: 'currentPassword', message: 'Current password is incorrect' },
      ]);
    }

    const passwordHash = await bcrypt.hash(newPassword, config.bcryptRounds);
    await prisma.user.update({ where: { id: userId }, data: { passwordHash } });
  }

  return { updateProfile, changePassword };
}
