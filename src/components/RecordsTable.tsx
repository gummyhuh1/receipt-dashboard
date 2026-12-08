import type { AgentOrder } from '../data/mock';
import { formatRecordTime } from '../data/mock';
import StatusBadge from './StatusBadge';

function itemsSummary(order: AgentOrder): string {
  return order.items
    .map((it) => {
      const bits = [it.name];
      if (it.size) bits.push(it.size);
      const variant = bits.join(' · ');
      return it.qty > 1 ? `${variant} · ×${it.qty}` : variant;
    })
    .join(', ');
}

export default function RecordsTable({
  orders,
  onSelect,
  emptyMessage = 'No records match your filters.',
}: {
  orders: AgentOrder[];
  onSelect: (recordId: string) => void;
  emptyMessage?: string;
}) {
  if (orders.length === 0) {
    return <div className="rc-table-empty">{emptyMessage}</div>;
  }
  return (
    <div className="rc-table-wrap">
      <table className="rc-table">
        <thead>
          <tr>
            <th>Record</th>
            <th>Time</th>
            <th>Customer</th>
            <th>Agent</th>
            <th>Items</th>
            <th className="rc-amount">Amount</th>
            <th>Approved with</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.recordId} onClick={() => onSelect(order.recordId)} tabIndex={0}>
              <td>
                <button
                  type="button"
                  className="rc-table-link rc-mono"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelect(order.recordId);
                  }}
                >
                  {order.recordId}
                </button>
              </td>
              <td>{formatRecordTime(order.createdAt)}</td>
              <td>{order.customer.name}</td>
              <td>{order.agent.name}</td>
              <td>{itemsSummary(order)}</td>
              <td className="rc-amount rc-mono">${order.total.toFixed(2)}</td>
              <td>{order.approval?.method === 'face_id' ? 'Face ID' : order.approval?.method === 'passcode' ? 'Passcode' : '—'}</td>
              <td>
                <StatusBadge status={order.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
