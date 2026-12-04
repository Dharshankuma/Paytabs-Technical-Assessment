export default function LoadingSpinner({ label = 'Loading...', fullHeight = false }) {
  return (
    <div
      className={`d-flex flex-column align-items-center justify-content-center text-center py-5 ${
        fullHeight ? 'min-vh-50' : ''
      }`}
      role="status"
      aria-live="polite"
    >
      <div
        className="spinner-border mb-3"
        style={{ color: 'var(--navy-900)', width: '2rem', height: '2rem' }}
      />
      <p className="mb-0 text-secondary small fw-medium">{label}</p>
    </div>
  );
}
