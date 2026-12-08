import { NavLink } from 'react-router-dom';
import { LayoutGrid, ShoppingCart, FileCheck2, Flag, Users, Plug, Settings as SettingsIcon } from 'lucide-react';
import logoLight from '../../design-system/logos/receipt-logo.svg';
import logoDark from '../../design-system/logos/receipt-logo-on-dark.svg';
import { useTheme } from '../theme';

const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: LayoutGrid, end: true },
  { to: '/agent-orders', label: 'Agent orders', icon: ShoppingCart },
  { to: '/confirmations', label: 'Confirmations', icon: FileCheck2 },
  { to: '/disputes', label: 'Disputes', icon: Flag },
  { to: '/agents', label: 'Agents', icon: Users },
  { to: '/integrations', label: 'Integrations', icon: Plug },
  { to: '/settings', label: 'Settings', icon: SettingsIcon },
];

export default function Sidebar() {
  const { theme } = useTheme();
  return (
    <aside className="rc-sidebar">
      <div className="rc-sidebar-logo">
        <img src={theme === 'dark' ? logoDark : logoLight} alt="Receipt" />
      </div>
      <button type="button" className="rc-store-switcher">
        <span className="rc-store-switcher-label">Store</span>
        <span className="rc-store-switcher-value">Ridgeline Outfitters</span>
      </button>
      <nav className="rc-nav">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `rc-nav-item${isActive ? ' active' : ''}`}
            >
              <Icon aria-hidden="true" />
              <span className="rc-nav-label">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
      <div className="rc-plugin-status">
        <div className="rc-plugin-status-row">
          <span className="rc-dot" aria-hidden="true" />
          <span>Checkout plugin connected</span>
        </div>
        <div className="rc-plugin-status-meta">v2.3 · last event 12s ago</div>
      </div>
    </aside>
  );
}
