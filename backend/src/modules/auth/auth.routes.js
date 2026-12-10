import { Router } from 'express';
import { validateBody } from '../../middleware/validate.js';
import { loginSchema, registerSchema } from './auth.schemas.js';

/** HTTP layer for /api/auth: validates input, delegates to the service, shapes the response. */
export function createAuthRouter({ authService }) {
  const router = Router();

  router.post('/register', validateBody(registerSchema), async (req, res) => {
    const result = await authService.register(req.body);
    res.status(201).json(result);
  });

  router.post('/login', validateBody(loginSchema), async (req, res) => {
    const result = await authService.login(req.body);
    res.json(result);
  });

  return router;
}
