import { z } from 'zod';
import { emailSchema, nameSchema, strongPasswordSchema } from '../auth/auth.schemas.js';

export const AVATAR_MAX_LENGTH = 700_000;

const phoneSchema = z
  .string()
  .trim()
  .regex(/^(\+?\d[\d\s-]{6,19})?$/, 'Phone must be a valid phone number')
  .transform((value) => value || null);

const avatarSchema = z
  .string()
  .max(AVATAR_MAX_LENGTH, 'Profile photo must be smaller than 500 KB')
  .regex(
    /^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/]+=*$/,
    'Profile photo must be a PNG, JPEG, WebP or GIF image',
  );

export const updateProfileSchema = z
  .object({
    name: nameSchema.optional(),
    email: emailSchema.optional(),
    phone: phoneSchema.nullable().optional(),
    avatarUrl: avatarSchema.nullable().optional(),
  })
  .refine((body) => Object.keys(body).length > 0, 'Provide at least one field to update');

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string({ error: 'Current password is required' })
      .min(1, 'Current password is required'),
    newPassword: strongPasswordSchema('New password'),
  })
  .refine((body) => body.newPassword !== body.currentPassword, {
    path: ['newPassword'],
    message: 'New password must be different from the current one',
  });
