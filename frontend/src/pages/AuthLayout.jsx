import { Logo } from '../components/ui/Logo.jsx';

/** Split screen for login/register: brand panel on the left (desktop), form card on the right. */
export function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-linear-to-br from-primary via-[#6d28d9] to-cat-concert-from p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div aria-hidden="true" className="absolute -right-24 -top-24 size-96 rounded-full bg-white/10 blur-2xl" />
        <div aria-hidden="true" className="absolute -bottom-32 -left-16 size-96 rounded-full bg-cat-festival-from/30 blur-3xl" />
        <Logo inverted />
        <div className="relative flex max-w-md flex-col gap-4">
          <p className="text-display-lg font-bold">Your next live experience starts here</p>
          <p className="text-body-lg text-white/80">
            Book verified tickets for concerts, theatre, stand-up comedy, sports finals and festivals across
            India in seconds.
          </p>
        </div>
        <p className="relative text-label-md text-white/70">Concerts · Conferences · Sports · Theatre · Comedy · Festivals</p>
      </aside>

      <main className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="flex w-full max-w-md flex-col gap-8">
          <div className="lg:hidden">
            <Logo />
          </div>
          <div className="flex flex-col gap-6 rounded-2xl border border-outline-variant bg-surface p-6 shadow-card sm:p-8">
            <div className="flex flex-col gap-1">
              <h1 className="text-headline-md font-bold">{title}</h1>
              <p className="text-body-md text-on-surface-muted">{subtitle}</p>
            </div>
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
