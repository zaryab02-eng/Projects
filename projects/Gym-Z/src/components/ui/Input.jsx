export default function Input({
  label,
  error,
  className = "",
  wrapperClassName = "",
  required,
  ...props
}) {
  return (
    <label className={`block ${wrapperClassName}`}>
      {label && (
        <span className="field-label">
          {label}
          {required && <span className="text-copper-400"> *</span>}
        </span>
      )}
      <input
        className={`field ${error ? "border-vitality-critical" : "border-ink-600"} px-3.5 placeholder:text-ink-500 ${className}`}
        aria-invalid={!!error}
        {...props}
      />
      {error && (
        <span className="form-error" role="alert">
          {error}
        </span>
      )}
    </label>
  );
}
