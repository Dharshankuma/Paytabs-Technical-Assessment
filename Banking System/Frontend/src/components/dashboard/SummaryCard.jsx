export default function SummaryCard({
  title,
  value,
  subtitle,
  icon: Icon,
  tone = 'navy',
}) {
  const toneStyles = {
    navy: { bg: 'var(--navy-50)', color: 'var(--navy-900)' },
    success: { bg: 'var(--success-bg)', color: 'var(--success-text)' },
    danger: { bg: 'var(--danger-bg)', color: 'var(--danger-text)' },
    blue: { bg: '#EFF6FF', color: '#1D4ED8' },
  };

  const badgeStyle = toneStyles[tone] || toneStyles.navy;

  return (
    <div className="bank-card bank-card-interactive p-3 p-md-4 h-100">
      <div className="d-flex align-items-start justify-content-between gap-3">
        <div className="min-w-0">
          <div className="text-secondary small fw-medium mb-2">{title}</div>
          <div
            className="fw-bold text-dark tabular-nums"
            style={{ fontSize: '1.55rem', lineHeight: 1.2, letterSpacing: '-0.02em' }}
          >
            {value}
          </div>
          {subtitle ? (
            <div className="text-muted mt-2" style={{ fontSize: '0.78rem' }}>
              {subtitle}
            </div>
          ) : null}
        </div>

        {Icon ? (
          <div
            className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
            style={{
              width: 44,
              height: 44,
              backgroundColor: badgeStyle.bg,
              color: badgeStyle.color,
            }}
          >
            <Icon size={20} strokeWidth={2} />
          </div>
        ) : null}
      </div>
    </div>
  );
}
