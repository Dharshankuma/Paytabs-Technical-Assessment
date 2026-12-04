import { Inbox } from 'lucide-react';

export default function EmptyState({
  icon: Icon = Inbox,
  title = 'No records found',
  description = 'There are no items matching your current criteria.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="text-center py-5 px-3">
      <div
        className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
        style={{
          width: 56,
          height: 56,
          backgroundColor: 'var(--navy-50)',
          color: 'var(--navy-700)',
        }}
      >
        <Icon size={24} strokeWidth={1.8} />
      </div>
      <h6 className="fw-semibold text-dark mb-1">{title}</h6>
      <p className="text-secondary small mb-3 mx-auto" style={{ maxWidth: 380 }}>
        {description}
      </p>
      {actionLabel && onAction ? (
        <button type="button" className="btn btn-sm btn-outline-navy px-3" onClick={onAction}>
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}
