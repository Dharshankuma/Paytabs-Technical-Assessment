import { Search, X } from 'lucide-react';

export default function SearchBar({
  value,
  onChange,
  placeholder = 'Search...',
  ariaLabel = 'Search',
}) {
  return (
    <div className="position-relative">
      <Search
        size={16}
        className="position-absolute top-50 translate-middle-y text-muted"
        style={{ left: '0.85rem', pointerEvents: 'none' }}
      />
      <input
        type="text"
        className="form-control form-control-sm"
        style={{
          paddingLeft: '2.35rem',
          paddingRight: value ? '2.2rem' : '0.75rem',
          height: '38px',
          borderRadius: 'var(--radius-sm)',
        }}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
      />
      {value ? (
        <button
          type="button"
          className="btn btn-link p-0 position-absolute top-50 translate-middle-y text-muted"
          style={{ right: '0.65rem' }}
          onClick={() => onChange('')}
          aria-label="Clear search"
        >
          <X size={15} />
        </button>
      ) : null}
    </div>
  );
}
