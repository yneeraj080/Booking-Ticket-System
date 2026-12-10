import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../context/AuthContext.jsx';

/** Only logged-in users get through; others go to /login and come back afterwards. */
export function RequireAuth() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location }} />;
  return <Outlet />;
}

/** Only admins get through; everyone else lands on the events page. */
export function RequireAdmin() {
  const { isAdmin } = useAuth();
  return isAdmin ? <Outlet /> : <Navigate to="/" replace />;
}

/**
 * Login/register pages for logged-out users only. Once a user signs in here, this
 * guard sends them to the page they originally asked for (or the events page).
 */
export function GuestOnly() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  if (!isAuthenticated) return <Outlet />;

  const from = location.state?.from;
  return <Navigate to={from ? `${from.pathname}${from.search ?? ''}` : '/'} replace />;
}
