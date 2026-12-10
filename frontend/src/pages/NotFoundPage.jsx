import { Link } from 'react-router';
import { Logo } from '../components/ui/Logo.jsx';

export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-4 text-center">
      <Logo />
      <div className="flex flex-col gap-2">
        <p className="font-mono text-price-lg font-bold text-primary">404</p>
        <h1 className="text-headline-md font-bold">Page not found</h1>
        <p className="text-body-lg text-on-surface-muted">The page you are looking for does not exist.</p>
      </div>
      <Link to="/" className="rounded-lg bg-primary px-4 py-2.5 text-label-lg font-semibold text-on-primary hover:bg-primary-hover">
        Back to events
      </Link>
    </main>
  );
}
