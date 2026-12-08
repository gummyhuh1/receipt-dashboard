import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { listOrders, type OrderStatus } from '../data/mock';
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

export default function Confirmations() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<OrderStatus | null>(null);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);

  const allMatching = useMemo(() => listOrders({ search }).filter((o) => !status || o.status === status), [search, status]);
  const visible = allMatching.slice(0, visibleCount);
  const selectedOrder = selectedRecordId ? allMatching.find((o) => o.recordId === selectedRecordId) : null;

  return (
    <div className="rc-page">
      <div className="rc-topbar">
        <div className="rc-topbar-title">
          <h1 className="text-h1" style={{ margin: 0 }}>
            Confirmations
          </h1>
          <span className="rc-pill">Sample data</span>
        </div>
        <div className="rc-search">
          <Search aria-hidden="true" />
          <input
            className="rc-input"
            type="text"
            placeholder="Search record ID, customer, order"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            aria-label="Search record ID, customer, order"
          />
        </div>
      </div>

      <div className="rc-filter-bar">
        <div className="rc-chip-group">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.label}
              type="button"
              className={`rc-chip${status === f.id ? ' active' : ''}`}
              onClick={() => {
                setStatus(f.id);
                setVisibleCount(PAGE_SIZE);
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
            All confirmation records
          </h3>
          <span className="rc-field-help">
            Showing {visible.length} of {allMatching.length}
          </span>
        </div>
        <RecordsTable orders={visible} onSelect={setSelectedRecordId} />
        {visibleCount < allMatching.length && (
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: 'var(--space-4)' }}>
            <button type="button" className="rc-btn" onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}>
              Load more records
            </button>
          </div>
        )}
      </div>

      {selectedOrder && <RecordDetailPanel order={selectedOrder} onClose={() => setSelectedRecordId(null)} />}
    </div>
  );
}
