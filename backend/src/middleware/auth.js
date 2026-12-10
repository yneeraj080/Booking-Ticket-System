import { ForbiddenError, UnauthorizedError } from '../errors.js';
import { verifyToken } from '../lib/tokens.js';
import { toPublicUser } from '../modules/auth/user.presenter.js';

/**
 * Requires a valid `Authorization: Bearer <jwt>` header and attaches the
 * current user to `req.user`. The user is re-read from the database so that
 * deleted accounts and role changes take effect immediately.
 */
export function createAuthenticate({ prisma }) {
  return async function authenticate(req, res, next) {
    const [scheme, token] = (req.get('Authorization') ?? '').split(' ');
    if (scheme !== 'Bearer' || !token) throw new UnauthorizedError();

    let payload;
    try {
      payload = verifyToken(token);
    } catch {
      throw new UnauthorizedError('Invalid or expired token');
    }

    const user = await prisma.user.findUnique({ where: { id: Number(payload.sub) } });
    if (!user) throw new UnauthorizedError('Invalid or expired token');

    req.user = toPublicUser(user);
    next();
  };
}

/** Allows the request through only if the authenticated user has the given role. */
export function requireRole(role) {
  return function checkRole(req, res, next) {
    if (req.user?.role !== role) throw new ForbiddenError();
    next();
  };
}
