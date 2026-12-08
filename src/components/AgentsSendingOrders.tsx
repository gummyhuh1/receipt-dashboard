import type { AgentSummary } from '../data/mock';

export default function AgentsSendingOrders({ agents }: { agents: AgentSummary[] }) {
  const maxTotal = Math.max(1, ...agents.map((a) => a.total));
  return (
    <div>
      <div className="rc-card-head">
        <h3 className="text-h3" style={{ margin: 0 }}>
          Agents sending orders
        </h3>
      </div>
      {agents.length === 0 ? (
        <div className="rc-table-empty">No agent orders in this range.</div>
      ) : (
        agents.map((agent) => (
          <div className="rc-agent-row" key={agent.id}>
            <div className="rc-agent-row-top">
              <span className="rc-agent-name">
                {agent.name}
                {agent.needsReview && <span className="rc-badge rc-badge-review">Needs review</span>}
              </span>
              <span className="rc-agent-count rc-mono">{agent.total.toLocaleString()}</span>
            </div>
            <div className="rc-share-bar">
              <div className="rc-share-bar-fill" style={{ width: `${(agent.total / maxTotal) * 100}%` }} />
            </div>
            <div className="rc-agent-rate-row">
              <span>Confirmation rate</span>
              <span className="rc-mono">{agent.confirmationRate}%</span>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
