import { Route, Routes } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import UserMenu from './components/UserMenu';
import Overview from './pages/Overview';
import AgentOrders from './pages/AgentOrders';
import Confirmations from './pages/Confirmations';
import Disputes from './pages/Disputes';
import Agents from './pages/Agents';
import Integrations from './pages/Integrations';
import Settings from './pages/Settings';

export default function App() {
  return (
    <div className="rc-app">
      <Sidebar />
      <div className="rc-main">
        <div className="rc-header-end-wrap" style={{ display: 'flex', justifyContent: 'flex-end', padding: 'var(--space-4) var(--space-6) 0' }}>
          <UserMenu />
        </div>
        <Routes>
          <Route path="/" element={<Overview />} />
          <Route path="/agent-orders" element={<AgentOrders />} />
          <Route path="/confirmations" element={<Confirmations />} />
          <Route path="/disputes" element={<Disputes />} />
          <Route path="/agents" element={<Agents />} />
          <Route path="/integrations" element={<Integrations />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </div>
    </div>
  );
}
