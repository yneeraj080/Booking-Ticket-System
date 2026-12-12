import { z } from 'zod';

export const emailSchema = z
  .string({ error: 'Email is required' })
  .trim()
  .toLowerCase()
  .pipe(z.email('Email must be a valid email address'));

export const nameSchema = z
  .string({ error: 'Name is required' })
  .trim()
  .min(1, 'Name is required')
  .max(100, 'Name must be at most 100 characters');
export const strongPasswordSchema = (label = 'Password') =>
  z
    .string({ error: `${label} is required` })
    .min(8, `${label} must be at least 8 characters`)
    .max(72, `${label} must be at most 72 characters`)
    .regex(/[a-z]/, `${label} must include a lowercase letter`)
    .regex(/[A-Z]/, `${label} must include an uppercase letter`)
    .regex(/[0-9]/, `${label} must include a number`)
    .regex(/[^A-Za-z0-9]/, `${label} must include a symbol`);
export const registerSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: strongPasswordSchema(),
});
export const loginSchema = z.object({
  email: emailSchema,
  password: z.string({ error: 'Password is required' }).min(1, 'Password is required'),
});
