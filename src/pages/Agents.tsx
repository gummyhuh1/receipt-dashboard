import { useState } from 'react';
import { ALL_ORDERS, computeOverview, declineReasonBreakdown, listOrders } from '../data/mock';
import Switch from '../components/Switch';

export default function Agents() {
  const stats = computeOverview(ALL_ORDERS);
  const [paused, setPaused] = useState<Record<string, boolean>>({});

  return (
    <div className="rc-page">
      <div className="rc-topbar">
        <div className="rc-topbar-title">
          <h1 className="text-h1" style={{ margin: 0 }}>
            Agents
          </h1>
          <span className="rc-pill">Sample data</span>
        </div>
      </div>

      {stats.agents.map((agent) => {
        const agentOrders = listOrders({ agentId: agent.id });
        const reasons = declineReasonBreakdown(agentOrders).filter((r) => r.count > 0);
        const maxReason = Math.max(1, ...reasons.map((r) => r.count));
        const isPaused = paused[agent.id] ?? false;

        return (
          <div className="rc-card rc-agent-detail-card" key={agent.id}>
            <div className="rc-agent-detail-head">
              <div>
                <span className="rc-agent-name" style={{ fontSize: 16 }}>
                  {agent.name}
                  {agent.needsReview && <span className="rc-badge rc-badge-review">Needs review</span>}
                  {isPaused && <span className="rc-badge">Paused</span>}
                </span>
              </div>
              <div className="rc-switch-row" style={{ border: 'none', padding: 0, gap: 'var(--space-3)' }}>
                <span className="rc-switch-row-label">{isPaused ? 'Paused' : 'Allowed to send orders'}</span>
                <Switch
                  checked={!isPaused}
                  onChange={(checked) => setPaused((p) => ({ ...p, [agent.id]: !checked }))}
                  label={`Allow orders from ${agent.name}`}
                />
              </div>
            </div>

            <div className="rc-agent-detail-stats">
              <div>
                <div className="rc-agent-stat-label">Volume</div>
                <div className="rc-agent-stat-value rc-mono">{agent.total.toLocaleString()}</div>
              </div>
              <div>
                <div className="rc-agent-stat-label">Confirmation rate</div>
                <div className="rc-agent-stat-value rc-mono">{agent.confirmationRate}%</div>
              </div>
              <div>
                <div className="rc-agent-stat-label">Declined orders</div>
                <div className="rc-agent-stat-value rc-mono">{reasons.reduce((s, r) => s + r.count, 0)}</div>
              </div>
            </div>

            {isPaused && <div className="rc-agent-paused-note">New orders from {agent.name} are paused. Existing records are unaffected.</div>}

            {reasons.length > 0 && (
              <div>
                <div className="rc-drawer-section-title" style={{ marginBottom: 'var(--space-2)' }}>
                  Decline reasons
                </div>
                {reasons.map((r) => (
                  <div className="rc-decline-bar-row" key={r.reason}>
                    <span className="rc-decline-bar-label">{r.label}</span>
                    <div className="rc-decline-bar-track">
                      <div className="rc-decline-bar-fill" style={{ width: `${(r.count / maxReason) * 100}%` }} />
                    </div>
                    <span className="rc-decline-bar-count">{r.count}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
