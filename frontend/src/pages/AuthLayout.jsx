import { BadgeCheck, IndianRupee, Zap } from 'lucide-react';
import { ThemeToggle } from '../components/ThemeToggle.jsx';
import { Logo } from '../components/ui/Logo.jsx';

const TRUST_POINTS = [
  { icon: BadgeCheck, label: 'Verified venues' },
  { icon: Zap, label: 'Instant passes' },
  { icon: IndianRupee, label: 'Transparent INR pricing' },
];

export function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-linear-to-br from-[#4f46e5] via-[#6d28d9] to-cat-concert-from p-12 text-white lg:flex lg:flex-col lg:justify-between">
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

      <main className="dot-grid relative flex items-center justify-center bg-surface-background px-4 py-16 sm:px-8">
        <div className="absolute right-4 top-4 sm:right-6 sm:top-6">
          <ThemeToggle />
        </div>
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
          <ul aria-label="Why StagePass" className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-on-surface-muted">
            {TRUST_POINTS.map(({ icon: Icon, label }) => (
              <li key={label} className="inline-flex items-center gap-1.5 text-label-md font-semibold">
                <Icon className="size-4 text-primary" aria-hidden="true" />
                {label}
              </li>
            ))}
          </ul>
        </div>
      </main>
    </div>
  );
}
