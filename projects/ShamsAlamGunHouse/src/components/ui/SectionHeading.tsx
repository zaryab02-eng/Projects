import { RevealOnScroll } from "./RevealOnScroll";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  /** Tight, left-aligned header for inner pages (Gallery, Accessories). */
  compact?: boolean;
}

/**
 * Standard section header used across every major section: a small
 * mono eyebrow label, a large serif title, and an optional description.
 * Keeping this in one component is what keeps section headers visually
 * consistent site-wide. `compact` is the small version for inner pages.
 */
export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  compact = false,
}: SectionHeadingProps) {
  if (compact) {
    return (
      <RevealOnScroll className="mb-4 flex max-w-2xl flex-col items-start gap-1 text-left sm:mb-5">
        <span className="eyebrow !text-[11px] sm:!text-xs">{eyebrow}</span>
        <h2 className="section-heading text-balance !text-2xl sm:!text-3xl">
          {title}
        </h2>
        {description && <p className="body-copy text-sm">{description}</p>}
      </RevealOnScroll>
    );
  }

  const alignment =
    align === "center"
      ? "items-center text-center mx-auto"
      : "items-start text-left";

  return (
    <RevealOnScroll
      className={`flex flex-col ${alignment} max-w-2xl gap-4 mb-16`}
    >
      <span className="eyebrow">{eyebrow}</span>
      <h2 className="section-heading text-balance">{title}</h2>
      {description && (
        <p className="body-copy text-base sm:text-lg">{description}</p>
      )}
      <span className="rule mt-2" />
    </RevealOnScroll>
  );
}
