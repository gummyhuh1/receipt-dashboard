import { useEffect, useRef, useState } from 'react';
import { User, Sun, Moon } from 'lucide-react';
import { useTheme } from '../theme';

export default function UserMenu() {
  const [open, setOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  return (
    <div className="rc-user-menu" ref={ref}>
      <button
        type="button"
        className="rc-btn rc-btn-sm"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <User aria-hidden="true" />
        Merchant user
      </button>
      {open && (
        <div className="rc-user-menu-panel" role="menu">
          <button type="button" role="menuitem" className="rc-user-menu-item" onClick={toggleTheme}>
            <span>{theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}</span>
            {theme === 'dark' ? <Sun aria-hidden="true" width={16} height={16} /> : <Moon aria-hidden="true" width={16} height={16} />}
          </button>
        </div>
      )}
    </div>
  );
}
