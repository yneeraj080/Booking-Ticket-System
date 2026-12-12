import { Router } from 'express';
import { validateBody } from '../../middleware/validate.js';
import { changePasswordSchema, updateProfileSchema } from './users.schemas.js';

export function createUsersRouter({ usersService }) {
  const router = Router();

  router.patch('/me', validateBody(updateProfileSchema), async (req, res) => {
    res.json(await usersService.updateProfile(req.user.id, req.body));
  });

  router.put('/me/password', validateBody(changePasswordSchema), async (req, res) => {
    await usersService.changePassword(req.user.id, req.body);
    res.status(204).end();
  });

  return router;
}
