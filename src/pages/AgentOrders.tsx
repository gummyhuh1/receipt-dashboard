import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { AGENTS, DATE_RANGE_BOUNDS, listOrders, type OrderStatus } from '../data/mock';
import RecordsTable from '../components/RecordsTable';
import RecordDetailPanel from '../components/RecordDetailPanel';

const STATUS_FILTERS: { id: OrderStatus | null; label: string }[] = [
  { id: null, label: 'All statuses' },
  { id: 'verified', label: 'Verified' },
  { id: 'declined', label: 'Declined' },
  { id: 'expired', label: 'Expired' },
  { id: 'disputed', label: 'Disputed' },
];

const PAGE_SIZE = 50;

export default function AgentOrders() {
  const [start, setStart] = useState(DATE_RANGE_BOUNDS.start);
  const [end, setEnd] = useState(DATE_RANGE_BOUNDS.end);
  const [agentId, setAgentId] = useState<string | null>(null);
  const [status, setStatus] = useState<OrderStatus | null>(null);
  const [search, setSearch] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);

  const allMatching = useMemo(
    () => listOrders({ start, end, agentId, search }).filter((o) => !status || o.status === status),
    [start, end, agentId, status, search],
  );
  const visible = allMatching.slice(0, visibleCount);
  const selectedOrder = selectedRecordId ? allMatching.find((o) => o.recordId === selectedRecordId) : null;

  function resetPaging() {
    setVisibleCount(PAGE_SIZE);
  }

  return (
    <div className="rc-page">
      <div className="rc-topbar">
        <div className="rc-topbar-title">
          <h1 className="text-h1" style={{ margin: 0 }}>
            Agent orders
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
              onChange={(e) => {
                setSearch(e.target.value);
                resetPaging();
              }}
              aria-label="Search record ID, customer, order"
            />
          </div>
          <div className="rc-date-range">
            <input
              type="date"
              className="rc-mono"
              value={start}
              max={end}
              onChange={(e) => {
                setStart(e.target.value);
                resetPaging();
              }}
              aria-label="Start date"
            />
            <span style={{ color: 'var(--ink-muted)' }}>–</span>
            <input
              type="date"
              className="rc-mono"
              value={end}
              min={start}
              onChange={(e) => {
                setEnd(e.target.value);
                resetPaging();
              }}
              aria-label="End date"
            />
          </div>
        </div>
      </div>

      <div className="rc-filter-bar">
        <span className="text-label" style={{ color: 'var(--ink-muted)' }}>
          Agent
        </span>
        <div className="rc-chip-group">
          <button
            type="button"
            className={`rc-chip${agentId === null ? ' active' : ''}`}
            onClick={() => {
              setAgentId(null);
              resetPaging();
            }}
          >
            All agents
          </button>
          {AGENTS.map((a) => (
            <button
              key={a.id}
              type="button"
              className={`rc-chip${agentId === a.id ? ' active' : ''}`}
              onClick={() => {
                setAgentId(a.id);
                resetPaging();
              }}
            >
              {a.name}
            </button>
          ))}
        </div>
      </div>

      <div className="rc-filter-bar">
        <span className="text-label" style={{ color: 'var(--ink-muted)' }}>
          Status
        </span>
        <div className="rc-chip-group">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.label}
              type="button"
              className={`rc-chip${status === f.id ? ' active' : ''}`}
              onClick={() => {
                setStatus(f.id);
                resetPaging();
              }}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="rc-card">
        <div className="rc-card-head">
          <h3 className="text-h3" style={{ margin: 0 }}>
            All agent orders
          </h3>
          <span className="rc-field-help">
            Showing {visible.length} of {allMatching.length}
          </span>
        </div>
        <div className="rc-table-scroll">
          <RecordsTable orders={visible} onSelect={setSelectedRecordId} />
        </div>
        {visibleCount < allMatching.length && (
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: 'var(--space-4)' }}>
            <button type="button" className="rc-btn" onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}>
              Load more orders
            </button>
          </div>
        )}
      </div>

      {selectedOrder && <RecordDetailPanel order={selectedOrder} onClose={() => setSelectedRecordId(null)} />}
    </div>
  );
}
