import { CheckCircle2, Clock, XCircle } from 'lucide-react';

const STATUS_CONFIG = {
  SUCCESS: {
    label: 'Success',
    bg: 'var(--success-bg)',
    color: 'var(--success-text)',
    border: 'var(--success-border)',
    icon: CheckCircle2,
  },
  DECLINED: {
    label: 'Declined',
    bg: 'var(--danger-bg)',
    color: 'var(--danger-text)',
    border: 'var(--danger-border)',
    icon: XCircle,
  },
  PENDING: {
    label: 'Pending',
    bg: 'var(--warning-bg)',
    color: 'var(--warning-text)',
    border: 'var(--warning-border)',
    icon: Clock,
  },
};

export default function TransactionStatusBadge({ status }) {
  const normalized = String(status || '').toUpperCase();
  const config = STATUS_CONFIG[normalized] || {
    label: normalized || 'Unknown',
    bg: '#F1F5F9',
    color: '#475569',
    border: '#CBD5E1',
    icon: Clock,
  };
  const Icon = config.icon;

  return (
    <span
      className="d-inline-flex align-items-center gap-1 px-2 py-1 rounded-pill fw-semibold"
      style={{
        fontSize: '0.75rem',
        backgroundColor: config.bg,
        color: config.color,
        border: `1px solid ${config.border}`,
        whiteSpace: 'nowrap',
      }}
    >
      <Icon size={13} strokeWidth={2.2} />
      <span>{config.label}</span>
    </span>
  );
}
