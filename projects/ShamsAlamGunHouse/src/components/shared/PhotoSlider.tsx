import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/** Swipe left / right through photos (like an Instagram post). One photo = plain image.
 *  onImageClick(index): optional, called when a photo is tapped (used to open the zoom view). */
export function PhotoSlider({
  images,
  alt,
  imgClassName = "h-full w-full object-contain",
  onImageClick,
}: {
  images: string[];
  alt: string;
  imgClassName?: string;
  onImageClick?: (index: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const many = images.length > 1;

  const goTo = (i: number) => {
    const el = ref.current;
    if (!el) return;
    el.scrollTo({ left: i * el.clientWidth });
  };
  const onScroll = () => {
    const el = ref.current;
    if (!el || !el.clientWidth) return;
    setIndex(Math.round(el.scrollLeft / el.clientWidth));
  };

  return (
    <div className="relative h-full w-full">
      <div
        ref={ref}
        onScroll={onScroll}
        className="flex h-full w-full snap-x snap-mandatory scroll-smooth overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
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
              role={onImageClick ? "button" : undefined}
              tabIndex={onImageClick && index === i ? 0 : -1}
              aria-label={
                onImageClick
                  ? `Zoom photo ${i + 1} of ${images.length}: ${alt}`
                  : undefined
              }
              onKeyDown={(event) => {
                if (onImageClick && ["Enter", " "].includes(event.key)) {
                  event.preventDefault();
                  onImageClick(i);
                }
              }}
              onClick={
                onImageClick
                  ? (event) => {
                      event.currentTarget.focus({ preventScroll: true });
                      onImageClick(i);
                    }
                  : undefined
              }
              className={`${imgClassName} ${onImageClick ? "cursor-zoom-in focus-visible:-outline-offset-4" : ""}`}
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
              className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-iron/70 p-3 text-ivory"
            >
              <ChevronLeft size={20} />
            </button>
          )}
          {index < images.length - 1 && (
            <button
              type="button"
              aria-label="Next photo"
              onClick={() => goTo(index + 1)}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-iron/70 p-3 text-ivory"
            >
              <ChevronRight size={20} />
            </button>
          )}
          <span className="sr-only" role="status">
            Photo {index + 1} of {images.length}
          </span>
          <div className="pointer-events-none absolute inset-x-0 bottom-2 flex justify-center gap-1.5">
            {images.map((_, i) => (
              <span
                key={i}
                className={`h-1.5 w-1.5 rounded-full ${
                  i === index ? "bg-brass-light" : "bg-ivory/40"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
