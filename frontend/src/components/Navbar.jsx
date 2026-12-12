import { LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink } from 'react-router';
import { useAuth } from '../context/AuthContext.jsx';
import { ThemeToggle } from './ThemeToggle.jsx';
import { Avatar } from './ui/Avatar.jsx';
import { Logo } from './ui/Logo.jsx';

const linkClass = ({ isActive }) =>
  `rounded-lg px-3 py-1.5 text-label-lg font-semibold transition-colors duration-150 ${
    isActive
      ? 'bg-primary-container text-on-primary-container'
      : 'text-on-surface-muted hover:bg-surface-container hover:text-on-surface'
  }`;

function NavLinks({ isAdmin, onNavigate }) {
  return (
    <>
      <NavLink to="/" end className={linkClass} onClick={onNavigate}>
        Events
      </NavLink>
      <NavLink to="/bookings" className={linkClass} onClick={onNavigate}>
        My Bookings
      </NavLink>
      {isAdmin && (
        <NavLink to="/admin" className={linkClass} onClick={onNavigate}>
          Admin
        </NavLink>
      )}
    </>
  );
}

function RoleBadge({ role }) {
  return (
    <span className="rounded-full bg-primary-container px-2.5 py-0.5 text-label-md font-semibold text-on-primary-container">
      {role}
    </span>
  );
}

function ProfileLink({ user, onNavigate }) {
  return (
    <NavLink
      to="/profile"
      aria-label="My profile"
      onClick={onNavigate}
      className={({ isActive }) =>
        `flex items-center gap-2 rounded-full py-1 pl-1 pr-3 transition-colors hover:bg-surface-container ${
          isActive ? 'bg-surface-container' : ''
        }`
      }
    >
      <Avatar user={user} />
      <span className="text-label-lg font-semibold">{user.name}</span>
      <RoleBadge role={user.role} />
    </NavLink>
  );
}

export function Navbar() {
  const { user, isAdmin, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="sticky top-0 z-30 border-b border-outline-variant bg-surface/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-6 px-4 sm:px-8">
        <div className="flex items-center gap-8">
          <Link to="/" aria-label="StagePass home" className="rounded-lg">
            <Logo />
          </Link>
          <nav aria-label="Primary" className="hidden items-center gap-2 md:flex">
            <NavLinks isAdmin={isAdmin} />
          </nav>
        </div>

        <div className="flex items-center gap-2 md:gap-3">
          <ThemeToggle />
          <div className="hidden items-center gap-3 md:flex">
            <ProfileLink user={user} />
            <button
              type="button"
              onClick={signOut}
              className="inline-flex items-center gap-1.5 rounded-lg border border-outline px-3.5 py-1.5 text-label-lg font-semibold hover:bg-surface-container"
            >
              <LogOut className="size-4" aria-hidden="true" />
              Logout
            </button>
          </div>

          <button
            type="button"
            className="rounded-lg p-2 hover:bg-surface-container md:hidden"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div id="mobile-menu" className="border-t border-outline-variant bg-surface px-4 pb-4 md:hidden">
          <nav aria-label="Mobile" className="flex flex-col gap-1 py-3">
            <NavLinks isAdmin={isAdmin} onNavigate={closeMenu} />
          </nav>
          <div className="flex items-center justify-between border-t border-outline-variant pt-3">
            <ProfileLink user={user} onNavigate={closeMenu} />
            <button
              type="button"
              onClick={signOut}
              className="inline-flex items-center gap-1.5 rounded-lg border border-outline px-3 py-1.5 text-label-lg font-semibold"
            >
              <LogOut className="size-4" aria-hidden="true" />
              Logout
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
