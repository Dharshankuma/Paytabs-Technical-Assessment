import { useEffect } from 'react';
import { ShieldCheck, X } from 'lucide-react';

export default function ConfirmationModal({
  isOpen,
  title = 'Confirm Action',
  description,
  details = [],
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  isProcessing = false,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isProcessing) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isProcessing, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      className="modal d-block"
      tabIndex="-1"
      role="dialog"
      aria-modal="true"
      style={{ backgroundColor: 'rgba(9, 25, 46, 0.55)', zIndex: 1060 }}
    >
      <div className="modal-dialog modal-dialog-centered">
        <div
          className="modal-content border-0"
          style={{ borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-modal)' }}
        >
          <div className="modal-header border-bottom px-4 py-3">
            <div className="d-flex align-items-center gap-2">
              <div
                className="d-flex align-items-center justify-content-center rounded-2"
                style={{
                  width: 34,
                  height: 34,
                  backgroundColor: 'var(--navy-50)',
                  color: 'var(--navy-900)',
                }}
              >
                <ShieldCheck size={18} />
              </div>
              <h5 className="modal-title fw-semibold mb-0 fs-6">{title}</h5>
            </div>
            <button
              type="button"
              className="btn btn-sm btn-link text-secondary p-1"
              onClick={onCancel}
              disabled={isProcessing}
              aria-label="Close modal"
            >
              <X size={18} />
            </button>
          </div>

          <div className="modal-body px-4 py-3">
            {description ? <p className="text-secondary small mb-3">{description}</p> : null}

            {details.length > 0 ? (
              <div
                className="rounded-3 p-3 border"
                style={{ backgroundColor: 'var(--bg-subtle)' }}
              >
                {details.map((item, idx) => (
                  <div
                    key={item.label}
                    className={`d-flex justify-content-between align-items-center small ${
                      idx < details.length - 1 ? 'mb-2 pb-2 border-bottom' : ''
                    }`}
                  >
                    <span className="text-secondary">{item.label}</span>
                    <span className="fw-semibold text-dark tabular-nums">{item.value}</span>
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          <div className="modal-footer border-top px-4 py-3 gap-2">
            <button
              type="button"
              className="btn btn-outline-navy px-3"
              onClick={onCancel}
              disabled={isProcessing}
            >
              {cancelLabel}
            </button>
            <button
              type="button"
              className="btn btn-navy px-4 d-inline-flex align-items-center gap-2"
              onClick={onConfirm}
              disabled={isProcessing}
            >
              {isProcessing ? (
                <>
                  <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />
                  <span>Processing...</span>
                </>
              ) : (
                confirmLabel
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
