import { Ticket } from 'lucide-react';
import { Link } from 'react-router';
import { useAuth } from '../context/AuthContext.jsx';

const linkClass = 'text-label-md font-semibold transition-colors hover:text-on-surface';

export function Footer() {
  const { isAdmin } = useAuth();

  return (
    <footer className="mt-auto border-t border-outline-variant bg-surface py-6">
      <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-8">
        <div className="flex items-center gap-2 text-on-surface-muted">
          <span className="inline-flex size-6 items-center justify-center rounded-md bg-primary text-on-primary">
            <Ticket className="size-3.5" aria-hidden="true" />
          </span>
          <span className="text-label-md font-semibold text-on-surface">StagePass</span>
          <span className="text-body-md">· Live events across India</span>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-on-surface-muted">
          <Link to="/" className={linkClass}>
            Events
          </Link>
          <Link to="/bookings" className={linkClass}>
            My Bookings
          </Link>
          {isAdmin && (
            <Link to="/admin" className={linkClass}>
              Admin
            </Link>
          )}
          <span className="font-mono text-mono-code">INR (₹)</span>
        </nav>
      </div>
    </footer>
  );
}
