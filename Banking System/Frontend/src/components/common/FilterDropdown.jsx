export default function FilterDropdown({
  label,
  value,
  onChange,
  options = [],
  id,
}) {
  return (
    <select
      id={id}
      className="form-select form-select-sm"
      style={{ height: '38px', borderRadius: 'var(--radius-sm)' }}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label={label}
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}
