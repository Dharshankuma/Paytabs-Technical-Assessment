import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

const VARIANT_STYLES = {
  success: {
    icon: CheckCircle2,
    accent: '#047857',
    bg: '#ECFDF5',
    border: '#A7F3D0',
  },
  error: {
    icon: AlertCircle,
    accent: '#B91C1C',
    bg: '#FEF2F2',
    border: '#FECACA',
  },
  info: {
    icon: Info,
    accent: '#0F2744',
    bg: '#F8FAFC',
    border: '#CBD5E1',
  },
};

export default function ToastNotification({ toasts = [], onDismiss }) {
  if (toasts.length === 0) return null;

  return (
    <div className="toast-container-fixed" role="region" aria-label="Notifications">
      {toasts.map((toast) => {
        const style = VARIANT_STYLES[toast.type] || VARIANT_STYLES.info;
        const Icon = style.icon;

        return (
          <div
            key={toast.id}
            className="d-flex align-items-start gap-2 p-3 rounded-3 bg-white"
            style={{
              border: `1px solid ${style.border}`,
              boxShadow: '0 10px 25px rgba(15, 39, 68, 0.12)',
            }}
            role="alert"
          >
            <div
              className="d-flex align-items-center justify-content-center rounded-circle flex-shrink-0 mt-1"
              style={{
                width: 28,
                height: 28,
                backgroundColor: style.bg,
                color: style.accent,
              }}
            >
              <Icon size={16} />
            </div>
            <div className="flex-grow-1 min-w-0">
              {toast.title ? (
                <div className="fw-semibold small text-dark">{toast.title}</div>
              ) : null}
              {toast.message ? (
                <div className="text-secondary small">{toast.message}</div>
              ) : null}
            </div>
            <button
              type="button"
              className="btn btn-link p-0 text-muted flex-shrink-0"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
            >
              <X size={15} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
