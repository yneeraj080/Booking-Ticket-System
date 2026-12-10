import { Outlet } from 'react-router';
import { Navbar } from './Navbar.jsx';

/** Frame for every logged-in page: navbar on top, centred content below. */
export function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col gap-8 px-4 py-8 sm:px-8 sm:py-10">
        <Outlet />
      </main>
    </div>
  );
}

/** Page title + optional subtitle and actions, used at the top of every page. */
export function PageHeader({ title, subtitle, actions }) {
  return (
    <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex flex-col gap-1">
        <h1 className="text-headline-md font-bold sm:text-headline-lg">{title}</h1>
        {subtitle && <p className="text-body-lg text-on-surface-muted">{subtitle}</p>}
      </div>
      {actions}
    </section>
  );
}
