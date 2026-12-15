export default function Select({
  label,
  error,
  options = [],
  required,
  className = "",
  ...props
}) {
  return (
    <label className="block min-w-0">
      {label && (
        <span className="field-label">
          {label}
          {required && <span className="text-copper-400"> *</span>}
        </span>
      )}
      <select
        className={`select-chevron field ${error ? "border-vitality-critical" : "border-ink-600"} pl-3.5 ${className}`}
        aria-invalid={!!error}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && (
        <span className="form-error" role="alert">
          {error}
        </span>
      )}
    </label>
  );
}
