// Pill buttons. Primary = copper, secondary = neutral fill.
export default function Button({
  children,
  variant = "primary",
  size = "md",
  className = "",
  disabled,
  loading,
  ...props
}) {
  const base =
    "inline-flex items-center justify-center gap-2 font-semibold rounded-full min-w-0 leading-tight py-2 select-none transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.97]";

  const variants = {
    primary: "bg-copper-600 text-white hover:bg-copper-700 shadow-sm",
    secondary: "bg-ink-700 text-ink-50 hover:bg-ink-600",
    ghost:
      "bg-transparent text-ink-100 border border-ink-600 hover:bg-ink-700/60",
    danger: "bg-[#ba3026] text-white hover:brightness-95",
    subtle: "bg-ink-700 text-ink-100 hover:bg-ink-600",
  };

  const sizes = {
    sm: "min-h-10 px-3.5 text-[13px]",
    md: "min-h-11 px-4 text-sm",
    lg: "min-h-12 px-6 text-[15px]",
  };

  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      aria-busy={!!loading}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <span className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      )}
      {children}
    </button>
  );
}
