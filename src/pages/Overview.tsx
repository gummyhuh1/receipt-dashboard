import { useMemo, useState } from 'react';
import { Search, Download } from 'lucide-react';
import { AGENTS, DATE_RANGE_BOUNDS, computeOverview, listOrders, listDisputes } from '../data/mock';
import RecordsTable from '../components/RecordsTable';
import RecordDetailPanel from '../components/RecordDetailPanel';
import AgentTrafficChart from '../components/AgentTrafficChart';
import AgentsSendingOrders from '../components/AgentsSendingOrders';
import NeedsAttention from '../components/NeedsAttention';
import WhyDeclined from '../components/WhyDeclined';

function monthDay(iso: string): string {
  const [, m, d] = iso.split('-');
  const months = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[Number(m)]} ${Number(d)}`;
}

export default function Overview() {
  const [start, setStart] = useState(DATE_RANGE_BOUNDS.start);
  const [end, setEnd] = useState(DATE_RANGE_BOUNDS.end);
  const [agentId, setAgentId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);

  const orders = useMemo(() => listOrders({ start, end, agentId, search }), [start, end, agentId, search]);
  const unsearchedOrders = useMemo(() => listOrders({ start, end, agentId }), [start, end, agentId]);
  const stats = useMemo(() => computeOverview(unsearchedOrders), [unsearchedOrders]);
  const disputes = useMemo(() => listDisputes({ start, end }), [start, end]);

  const selectedOrder = selectedRecordId ? orders.find((o) => o.recordId === selectedRecordId) ?? unsearchedOrders.find((o) => o.recordId === selectedRecordId) : null;

  const cartlyDeclineCount = unsearchedOrders.filter((o) => o.agent.id === 'cartly' && o.status === 'declined').length;

  return (
    <div className="rc-page">
      <div className="rc-topbar">
        <div className="rc-topbar-title">
          <h1 className="text-h1" style={{ margin: 0 }}>
            Overview
          </h1>
          <span className="rc-pill">Sample data</span>
        </div>
        <div className="rc-topbar-actions">
          <div className="rc-search">
            <Search aria-hidden="true" />
            <input
              className="rc-input"
              type="text"
              placeholder="Search record ID, customer, order"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search record ID, customer, order"
            />
          </div>
          <div className="rc-date-range">
            <input type="date" className="rc-mono" value={start} max={end} onChange={(e) => setStart(e.target.value)} aria-label="Start date" />
            <span style={{ color: 'var(--ink-muted)' }}>–</span>
            <input type="date" className="rc-mono" value={end} min={start} onChange={(e) => setEnd(e.target.value)} aria-label="End date" />
          </div>
          <button type="button" className="rc-btn rc-btn-primary">
            <Download aria-hidden="true" />
            Export records
          </button>
        </div>
      </div>

      <div className="rc-filter-bar">
        <span className="text-label" style={{ color: 'var(--ink-muted)' }}>
          Agent
        </span>
        <div className="rc-chip-group">
          <button type="button" className={`rc-chip${agentId === null ? ' active' : ''}`} onClick={() => setAgentId(null)}>
            All agents
          </button>
          {AGENTS.map((a) => (
            <button key={a.id} type="button" className={`rc-chip${agentId === a.id ? ' active' : ''}`} onClick={() => setAgentId(a.id)}>
              {a.name}
            </button>
          ))}
        </div>
      </div>

      <div className="rc-kpi-grid">
        <div className="rc-kpi-card">
          <span className="rc-kpi-label">Agent orders</span>
          <span className="rc-kpi-value rc-mono">{stats.totalOrders.toLocaleString()}</span>
          <span className="rc-kpi-sub">+18% vs October</span>
        </div>
        <div className="rc-kpi-card">
          <span className="rc-kpi-label">Confirmed by customers</span>
          <span className="rc-kpi-value rc-mono">{stats.confirmedRate.toFixed(1)}%</span>
          <span className="rc-kpi-sub">{stats.confirmedCount.toLocaleString()} orders approved with Face ID or passcode</span>
        </div>
        <div className="rc-kpi-card">
          <span className="rc-kpi-label">Mismatches caught</span>
          <span className="rc-kpi-value rc-mono">{stats.mismatchesCaught}</span>
          <span className="rc-kpi-sub">Wrong size, colour, quantity or price, stopped before charging</span>
        </div>
        <div className="rc-kpi-card">
          <span className="rc-kpi-label">Median time to confirm</span>
          <span className="rc-kpi-value rc-mono">{stats.medianConfirmSeconds}s</span>
          <span className="rc-kpi-sub">From checkout pause to approval</span>
        </div>
        <div className="rc-kpi-card">
          <span className="rc-kpi-label">Disputes with a record</span>
          <span className="rc-kpi-value rc-mono">
            {disputes.filter((d) => d.evidenceReady).length} of {disputes.length}
          </span>
          <span className="rc-kpi-sub">All had signed approval on file</span>
        </div>
      </div>

      <div className="rc-grid-2">
        <div className="rc-card">
          <AgentTrafficChart daily={stats.daily} />
        </div>
        <div className="rc-card">
          <AgentsSendingOrders agents={stats.agents} />
        </div>
      </div>

      <div className="rc-bottom-grid">
        <NeedsAttention disputes={disputes} cartlyDeclineCount={cartlyDeclineCount} />
        <WhyDeclined reasons={stats.declineReasons} />
      </div>

      <div className="rc-card">
        <div className="rc-card-head">
          <h3 className="text-h3" style={{ margin: 0 }}>
            Confirmation records
          </h3>
          <span className="rc-field-help">
            {monthDay(start)} – {monthDay(end)}
          </span>
        </div>
        <div className="rc-table-scroll">
          <RecordsTable orders={orders.slice(0, 50)} onSelect={setSelectedRecordId} />
        </div>
      </div>

      {selectedOrder && <RecordDetailPanel order={selectedOrder} onClose={() => setSelectedRecordId(null)} />}
    </div>
  );
}
