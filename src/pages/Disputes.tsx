import { useState } from 'react';
import { Download } from 'lucide-react';
import { ALL_DISPUTES, getOrder, formatRecordTime } from '../data/mock';
import RecordDetailPanel from '../components/RecordDetailPanel';

const STATUS_LABEL: Record<string, string> = { open: 'Open', won: 'Won', lost: 'Lost' };
const STATUS_CLASS: Record<string, string> = { open: 'rc-badge-review', won: 'rc-badge-verified', lost: 'rc-badge-disputed' };

export default function Disputes() {
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);
  const selectedOrder = selectedRecordId ? getOrder(selectedRecordId) : null;

  return (
    <div className="rc-page">
      <div className="rc-topbar">
        <div className="rc-topbar-title">
          <h1 className="text-h1" style={{ margin: 0 }}>
            Disputes
          </h1>
          <span className="rc-pill">Sample data</span>
        </div>
      </div>

      <div className="rc-card">
        <div className="rc-card-head">
          <h3 className="text-h3" style={{ margin: 0 }}>
            Open and closed disputes
          </h3>
          <span className="rc-field-help">{ALL_DISPUTES.length} total</span>
        </div>
        {ALL_DISPUTES.length === 0 ? (
          <div className="rc-table-empty">No disputes on record.</div>
        ) : (
          <div className="rc-table-wrap">
            <table className="rc-table">
              <thead>
                <tr>
                  <th>Record</th>
                  <th>Opened</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Evidence</th>
                </tr>
              </thead>
              <tbody>
                {ALL_DISPUTES.map((d) => (
                  <tr key={d.recordId} onClick={() => setSelectedRecordId(d.recordId)} tabIndex={0}>
                    <td>
                      <button
                        type="button"
                        className="rc-table-link rc-mono"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedRecordId(d.recordId);
                        }}
                      >
                        {d.recordId}
                      </button>
                    </td>
                    <td>{formatRecordTime(d.openedAt)}</td>
                    <td>{d.reason}</td>
                    <td>
                      <span className={`rc-badge ${STATUS_CLASS[d.status]}`}>{STATUS_LABEL[d.status]}</span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="rc-btn rc-btn-sm"
                        disabled={!d.evidenceReady}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Download aria-hidden="true" />
                        Download evidence
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedOrder && <RecordDetailPanel order={selectedOrder} onClose={() => setSelectedRecordId(null)} />}
    </div>
  );
}
