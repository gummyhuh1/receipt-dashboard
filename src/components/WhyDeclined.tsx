import type { DeclineReasonCount } from '../data/mock';

export default function WhyDeclined({ reasons }: { reasons: DeclineReasonCount[] }) {
  const total = reasons.reduce((s, r) => s + r.count, 0);
  const maxCount = Math.max(1, ...reasons.map((r) => r.count));
  return (
    <div className="rc-card">
      <div className="rc-card-head">
        <h3 className="text-h3" style={{ margin: 0 }}>
          Why customers declined
        </h3>
        <span className="rc-field-help">Total {total}</span>
      </div>
      {total === 0 ? (
        <div className="rc-table-empty">No declines in this range.</div>
      ) : (
        reasons
          .filter((r) => r.count > 0)
          .map((r) => (
            <div className="rc-decline-bar-row" key={r.reason}>
              <span className="rc-decline-bar-label">{r.label}</span>
              <div className="rc-decline-bar-track">
                <div className="rc-decline-bar-fill" style={{ width: `${(r.count / maxCount) * 100}%` }} />
              </div>
              <span className="rc-decline-bar-count">{r.count}</span>
            </div>
          ))
      )}
    </div>
  );
}
