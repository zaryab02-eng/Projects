import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/** Swipe left / right through photos. One photo = plain image. */
export default function PhotoSlider({ images, alt }) {
  const ref = useRef(null);
  const [index, setIndex] = useState(0);
  const many = images.length > 1;

  const goTo = (i) => {
    const el = ref.current;
    if (el)
      el.scrollTo({
        left: i * el.clientWidth,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
  };
  const onScroll = () => {
    const el = ref.current;
    if (el && el.clientWidth)
      setIndex(Math.round(el.scrollLeft / el.clientWidth));
  };

  return (
    <div
      className="relative h-full w-full"
      role="group"
      aria-label={many ? `Photo ${index + 1} of ${images.length}` : alt}
    >
      <div
        ref={ref}
        onScroll={onScroll}
        className="flex h-full w-full snap-x snap-mandatory overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {images.map((src, i) => (
          <div
            key={`${src}-${i}`}
            className="h-full w-full shrink-0 snap-center"
          >
            <img
              src={src}
              alt={many ? `${alt} (${i + 1} of ${images.length})` : alt}
              loading={i === 0 ? "eager" : "lazy"}
              draggable={false}
              className="h-full w-full object-contain"
            />
          </div>
        ))}
      </div>

      {many && (
        <>
          {index > 0 && (
            <button
              type="button"
              aria-label="Previous photo"
              onClick={() => goTo(index - 1)}
              className="absolute left-1 top-1/2 hidden -translate-y-1/2 rounded-full surface-sage p-3 text-ink shadow sm:block"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          )}
          {index < images.length - 1 && (
            <button
              type="button"
              aria-label="Next photo"
              onClick={() => goTo(index + 1)}
              className="absolute right-1 top-1/2 hidden -translate-y-1/2 rounded-full surface-sage p-3 text-ink shadow sm:block"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          )}
          <div className="pointer-events-none absolute inset-x-0 -bottom-3 flex justify-center gap-3">
            {images.map((_, i) => (
              <span
                key={i}
                className={`h-2 w-2 rounded-full transition-all ${i === index ? "bg-brand-dark !w-5" : "bg-ink/25"}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
