import { Landmark } from 'lucide-react';

export default function BrandLogo({ variant = 'light', compact = false }) {
  const isLight = variant === 'light';

  return (
    <div className="d-inline-flex align-items-center gap-2">
      <div
        className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
        style={{
          width: compact ? 34 : 40,
          height: compact ? 34 : 40,
          backgroundColor: isLight ? 'rgba(255, 255, 255, 0.14)' : 'var(--navy-900)',
          color: '#ffffff',
          border: isLight ? '1px solid rgba(255, 255, 255, 0.18)' : 'none',
        }}
      >
        <Landmark size={compact ? 18 : 20} strokeWidth={2.1} />
      </div>
      <div className="lh-sm">
        <div
          className="fw-bold"
          style={{
            fontSize: compact ? '0.95rem' : '1.05rem',
            letterSpacing: '-0.01em',
            color: isLight ? '#ffffff' : 'var(--navy-900)',
          }}
        >
          PayTabs
        </div>
        <div
          style={{
            fontSize: '0.7rem',
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            color: isLight ? 'rgba(255,255,255,0.68)' : 'var(--text-muted)',
          }}
        >
          Banking System
        </div>
      </div>
    </div>
  );
}
