import Icon from "../ui/Icon.jsx";

const TONES = {
  default: "bg-white/10 text-copper-300",
  active: "bg-vitality-full/15 text-vitality-full",
  critical: "bg-vitality-critical/15 text-vitality-critical",
  warn: "bg-vitality-warn/15 text-vitality-warn",
  steel: "bg-steel-500/15 text-steel-300",
};

export default function StatCard({
  label,
  value,
  tone = "default",
  icon,
  onClick,
  featured = false,
  className = "",
}) {
  const content = (
    <div
      className={`flex ${featured ? "flex-row items-center gap-4 lg:flex-col lg:items-start lg:gap-0" : "flex-col"}`}
    >
      <span
        className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${TONES[tone]}`}
      >
        <Icon name={icon} size={20} />
      </span>
      <div className={featured ? "lg:mt-4" : "mt-4"}>
        <p className="text-[28px] sm:text-[32px] leading-none font-semibold tracking-tight font-mono">
          {value}
        </p>
        <p className={`text-[13px] font-medium mt-1.5 ${featured ? "text-white/80" : "text-ink-300"}`}>{label}</p>
      </div>
      {onClick && featured && (
        <Icon
          name="chevronRight"
          size={18}
          className="ml-auto text-white/70 lg:hidden"
        />
      )}
    </div>
  );

  const base = `${featured ? "bg-[#25272d] border-copper-500/50 text-white" : "bg-ink-800 border-ink-700"} rounded-xl2 shadow-card border p-3.5 xl:p-5 animate-fade-up ${className}`;

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`${base} w-full text-left cursor-pointer hover:border-copper-400 active:scale-[0.98] transition-all`}
      >
        {content}
      </button>
    );
  }
  return <div className={base}>{content}</div>;
}
