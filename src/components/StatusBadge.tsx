import type { OrderStatus } from '../data/mock';

const STATUS_CONFIG: Record<OrderStatus, { label: string; className: string }> = {
  verified: { label: 'Verified', className: 'rc-badge-verified' },
  declined: { label: 'Declined', className: 'rc-badge-declined' },
  expired: { label: 'Expired', className: '' },
  disputed: { label: 'Disputed', className: 'rc-badge-disputed' },
  pending: { label: 'Pending', className: 'rc-badge-review' },
};

export default function StatusBadge({ status }: { status: OrderStatus }) {
  const config = STATUS_CONFIG[status];
  return <span className={`rc-badge ${config.className}`.trim()}>{config.label}</span>;
}
