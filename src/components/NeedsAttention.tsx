import type { ReactNode } from 'react';
import { Download } from 'lucide-react';
import type { Dispute } from '../data/mock';

export default function NeedsAttention({ disputes, cartlyDeclineCount }: { disputes: Dispute[]; cartlyDeclineCount: number }) {
  const openDispute = disputes.find((d) => d.status === 'open' && d.evidenceReady);
  const cards: { tone: 'danger' | 'review'; content: ReactNode }[] = [];

  if (openDispute) {
    cards.push({
      tone: 'danger',
      content: (
        <div>
          Chargeback on <span className="rc-mono">{openDispute.recordId}</span>. The signed Face ID approval is ready to send.{' '}
          <button type="button" className="rc-btn-ghost rc-btn rc-btn-sm" style={{ padding: 0, height: 'auto', display: 'inline-flex' }}>
            <Download aria-hidden="true" width={14} height={14} />
            Download evidence
          </button>
        </div>
      ),
    });
  }

  if (cartlyDeclineCount > 0) {
    cards.push({
      tone: 'review',
      content: <div>Cartly orders are declined more often. Most declines are wrong sizes. Check your size data feed.</div>,
    });
  }

  return (
    <div className="rc-card">
      <div className="rc-card-head">
        <h3 className="text-h3" style={{ margin: 0 }}>
          Needs attention
        </h3>
      </div>
      {cards.length === 0 ? (
        <div className="rc-table-empty">Nothing needs attention in this range.</div>
      ) : (
        <div className="rc-attention-list">
          {cards.map((c, i) => (
            <div className={`rc-alert rc-alert-${c.tone === 'danger' ? 'danger' : 'review'}`} key={i}>
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" aria-hidden="true">
                <circle cx="10" cy="10" r="8" />
                <path d="M10 9v5M10 6.2v.1" />
              </svg>
              {c.content}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
