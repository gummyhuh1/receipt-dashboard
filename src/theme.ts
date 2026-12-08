import { useCallback, useEffect, useState } from 'react';

export type Theme = 'light' | 'dark';

function readInitialTheme(): Theme {
  const stored = localStorage.getItem('receipt-theme');
  if (stored === 'dark' || stored === 'light') return stored;
  return 'light';
}

let listeners: Array<(t: Theme) => void> = [];
let current: Theme = readInitialTheme();

function setTheme(theme: Theme) {
  current = theme;
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('receipt-theme', theme);
  listeners.forEach((l) => l(theme));
}

export function useTheme() {
  const [theme, setLocal] = useState<Theme>(current);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', current);
    listeners.push(setLocal);
    return () => {
      listeners = listeners.filter((l) => l !== setLocal);
    };
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(current === 'dark' ? 'light' : 'dark');
  }, []);

  return { theme, toggleTheme, setTheme };
}
