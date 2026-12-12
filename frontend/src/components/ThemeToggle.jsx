import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext.jsx';

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';
  const Icon = isDark ? Sun : Moon;

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Light theme' : 'Dark theme'}
      className="grid size-9 place-items-center rounded-full border border-outline-variant text-on-surface-muted transition-colors hover:bg-surface-container hover:text-on-surface"
    >
      <Icon key={theme} className="size-[18px] animate-surface-enter" aria-hidden="true" />
    </button>
  );
}
