import { useRef, useState } from "react";

interface Props {
  beforeImage: string;
  afterImage: string;
  altText: string;
}

/**
 * Before/after slider. Both photos are shown whole (object-contain) inside the
 * same box, so photos of different sizes are never cropped.
 */
export function BeforeAfterSlider({ beforeImage, afterImage, altText }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState(50);

  const moveTo = (clientX: number) => {
    const r = box.current?.getBoundingClientRect();
    if (!r || r.width === 0) return;
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  };

  return (
    <div
      ref={box}
      role="slider"
      tabIndex={0}
      aria-label={`Before and after: ${altText}`}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pos)}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        moveTo(e.clientX);
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) moveTo(e.clientX);
      }}
      onKeyDown={(e) => {
        if (["Home", "End", "ArrowLeft", "ArrowRight"].includes(e.key))
          e.preventDefault();
        if (e.key === "Home") setPos(0);
        if (e.key === "End") setPos(100);
        if (e.key === "ArrowLeft") setPos((p) => Math.max(0, p - 5));
        if (e.key === "ArrowRight") setPos((p) => Math.min(100, p + 5));
      }}
      style={{ touchAction: "pan-y" }}
      className="relative aspect-[4/3] w-full cursor-ew-resize select-none overflow-hidden rounded-sm bg-iron"
    >
      {/* After (full) */}
      <img
        src={afterImage}
        alt={`After: ${altText}`}
        loading="lazy"
        draggable={false}
        className="absolute inset-0 h-full w-full object-contain"
      />

      {/* Before (revealed from the left) */}
      <div
        className="absolute inset-0 bg-iron"
        style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
      >
        <img
          src={beforeImage}
          alt={`Before: ${altText}`}
          loading="lazy"
          draggable={false}
          className="h-full w-full object-contain"
        />
      </div>

      <span className="pointer-events-none absolute left-2 top-2 rounded-sm bg-iron/80 px-2 py-0.5 font-mono text-xs uppercase tracking-widest2 text-ivory">
        Before
      </span>
      <span className="pointer-events-none absolute right-2 top-2 rounded-sm bg-iron/80 px-2 py-0.5 font-mono text-xs uppercase tracking-widest2 text-brass-light">
        After
      </span>

      {/* Divider + handle */}
      <div
        className="pointer-events-none absolute inset-y-0 w-0.5 bg-brass-light"
        style={{ left: `${pos}%` }}
      >
        <span className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-brass-light bg-iron text-xs text-brass-light">
          ⟷
        </span>
      </div>
    </div>
  );
}
