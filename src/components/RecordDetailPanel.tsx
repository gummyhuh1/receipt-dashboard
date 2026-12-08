import { X, Download } from 'lucide-react';
import type { AgentOrder } from '../data/mock';
import { formatRecordTime } from '../data/mock';
import StatusBadge from './StatusBadge';

export default function RecordDetailPanel({ order, onClose }: { order: AgentOrder; onClose: () => void }) {
  return (
    <>
      <div className="rc-drawer-overlay" onClick={onClose} />
      <div className="rc-drawer" role="dialog" aria-label={`Record ${order.recordId}`}>
        <div className="rc-drawer-head">
          <div>
            <div className="rc-mono text-body-sm" style={{ color: 'var(--ink-muted)' }}>
              {order.recordId}
            </div>
            <h2 className="text-h3" style={{ marginTop: 4 }}>
              {order.customer.name}
            </h2>
          </div>
          <button type="button" className="rc-drawer-close" onClick={onClose} aria-label="Close record detail">
            <X aria-hidden="true" />
          </button>
        </div>

        <StatusBadge status={order.status} />

        <div className="rc-drawer-section">
          <div className="rc-drawer-section-title">Order</div>
          {order.items.map((item, i) => (
            <div className="rc-drawer-line" key={i}>
              <span>
                {item.name}
                {item.size ? ` · ${item.size}` : ''}
                {item.colour ? ` · ${item.colour}` : ''}
                {item.qty > 1 ? ` · ×${item.qty}` : ''}
              </span>
              <span className="rc-mono">${(item.unitPrice * item.qty).toFixed(2)}</span>
            </div>
          ))}
          <hr className="rc-slip-tear" />
          <div className="rc-drawer-line">
            <span>Subtotal</span>
            <span className="rc-mono">${order.subtotal.toFixed(2)}</span>
          </div>
          <div className="rc-drawer-line">
            <span>Tax</span>
            <span className="rc-mono">${order.tax.toFixed(2)}</span>
          </div>
          <div className="rc-drawer-line">
            <span>Shipping</span>
            <span className="rc-mono">{order.shipping === 0 ? 'Free' : `$${order.shipping.toFixed(2)}`}</span>
          </div>
          <div className="rc-drawer-line">
            <strong>Total</strong>
            <strong className="rc-mono">${order.total.toFixed(2)}</strong>
          </div>
        </div>

        <div className="rc-drawer-section">
          <div className="rc-drawer-section-title">Approval</div>
          {order.approval ? (
            <>
              <div className="rc-drawer-line">
                <span>Method</span>
                <span>{order.approval.method === 'face_id' ? 'Face ID' : 'Passcode'}</span>
              </div>
              <div className="rc-drawer-line">
                <span>Approved at</span>
                <span>{formatRecordTime(order.approval.approvedAt)}</span>
              </div>
              <div className="rc-drawer-line">
                <span>Signature ID</span>
                <span className="rc-mono">{order.approval.signatureId}</span>
              </div>
            </>
          ) : (
            <div className="rc-drawer-line-meta">
              {order.status === 'declined' ? 'The customer declined before approving.' : 'No response before the confirmation expired.'}
            </div>
          )}
          {order.declineReason && (
            <div className="rc-drawer-line-meta">Decline reason: {order.declineReason.replace('_', ' ')}</div>
          )}
        </div>

        <div className="rc-drawer-section">
          <div className="rc-drawer-section-title">Journey</div>
          <ol className="rc-tl">
            {order.timeline.map((event, i) => (
              <li className="rc-tl-item" key={i}>
                <span className={`rc-tl-dot${i === order.timeline.length - 1 && (order.status === 'verified' || order.status === 'disputed') ? ' rc-tl-dot-ok' : ''}`}>
                  <svg width="8" height="8" viewBox="0 0 8 8" fill="currentColor" aria-hidden="true">
                    <circle cx="4" cy="4" r="4" />
                  </svg>
                </span>
                <div>
                  <div className="rc-tl-title">{event.event}</div>
                </div>
                <span className="rc-tl-time">{formatRecordTime(event.at).split(', ')[1]}</span>
              </li>
            ))}
          </ol>
        </div>

        <button type="button" className="rc-btn">
          <Download aria-hidden="true" />
          Download evidence
        </button>
      </div>
    </>
  );
}
