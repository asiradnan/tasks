'use client';

import { useTheme } from 'next-themes';

export default function AppThemeToggle({ inline = false }) {
  const { resolvedTheme, systemTheme, setTheme } = useTheme();

  const handleToggle = () => {
    const system =
      systemTheme ??
      (typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light');
    const current = resolvedTheme ?? system;
    const target = current === 'dark' ? 'light' : 'dark';
    setTheme(target === system ? 'system' : target);
  };

  return (
    <button
      type="button"
      className={
        inline
          ? 'app-theme-toggle app-theme-toggle--inline'
          : 'app-theme-toggle'
      }
      onClick={handleToggle}
    >
      <span className="app-only-light">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
        <span className="app-visually-hidden">Switch to dark theme</span>
      </span>
      <span className="app-only-dark">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
        <span className="app-visually-hidden">Switch to light theme</span>
      </span>
    </button>
  );
}
