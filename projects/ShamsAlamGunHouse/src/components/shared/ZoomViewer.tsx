import { useModal } from "@/hooks/useModal";
import { useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

const MAX = 5;
const clamp = (v: number, a: number, b: number) => Math.min(Math.max(v, a), b);

interface T {
  s: number;
  x: number;
  y: number;
}

/** Full-screen photo with pinch to zoom, drag, double-tap and mouse wheel. */
export function ZoomViewer({
  images,
  startIndex = 0,
  alt,
  onClose,
}: {
  images: string[];
  startIndex?: number;
  alt: string;
  onClose: () => void;
}) {
  const [index, setIndex] = useState(startIndex);
  const [t, setT] = useState<T>({ s: 1, x: 0, y: 0 });
  const dialog = useModal();
  const box = useRef<HTMLDivElement>(null);
  const pts = useRef(new Map<number, { x: number; y: number }>());
  const g = useRef({ dist: 1, s: 1, x: 0, y: 0, mx: 0, my: 0 });
  const lastTap = useRef(0);
  const moved = useRef(false);
  const many = images.length > 1;

  useEffect(() => {
    setT({ s: 1, x: 0, y: 0 });
  }, [index]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") setIndex((i) => Math.max(0, i - 1));
      if (e.key === "ArrowRight")
        setIndex((i) => Math.min(images.length - 1, i + 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [images.length]);

  const limit = (s: number, x: number, y: number): T => {
    const r = box.current?.getBoundingClientRect();
    const mx = r ? ((s - 1) * r.width) / 2 : 0;
    const my = r ? ((s - 1) * r.height) / 2 : 0;
    return { s, x: clamp(x, -mx, mx), y: clamp(y, -my, my) };
  };

  const begin = () => {
    const p = Array.from(pts.current.values());
    g.current.s = t.s;
    g.current.x = t.x;
    g.current.y = t.y;
    if (p.length >= 2) {
      g.current.dist = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) || 1;
      g.current.mx = (p[0].x + p[1].x) / 2;
      g.current.my = (p[0].y + p[1].y) / 2;
    } else if (p.length === 1) {
      g.current.mx = p[0].x;
      g.current.my = p[0].y;
    }
  };

  const down = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    moved.current = false;
    begin();
  };

  const move = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!pts.current.has(e.pointerId)) return;
    pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const p = Array.from(pts.current.values());
    if (p.length >= 2) {
      const d = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
      const mx = (p[0].x + p[1].x) / 2;
      const my = (p[0].y + p[1].y) / 2;
      const s = clamp((g.current.s * d) / g.current.dist, 1, MAX);
      moved.current = true;
      setT(
        limit(
          s,
          g.current.x + (mx - g.current.mx),
          g.current.y + (my - g.current.my),
        ),
      );
    } else if (p.length === 1) {
      const dx = p[0].x - g.current.mx;
      const dy = p[0].y - g.current.my;
      if (Math.abs(dx) + Math.abs(dy) > 6) moved.current = true;
      if (g.current.s > 1)
        setT(limit(g.current.s, g.current.x + dx, g.current.y + dy));
    }
  };

  const up = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!pts.current.has(e.pointerId)) return;
    pts.current.delete(e.pointerId);
    if (pts.current.size > 0) {
      begin();
      return;
    }
    if (!moved.current) {
      const now = Date.now();
      if (now - lastTap.current < 300) {
        lastTap.current = 0;
        setT(t.s > 1 ? { s: 1, x: 0, y: 0 } : { s: 2.5, x: 0, y: 0 });
      } else {
        lastTap.current = now;
      }
    } else if (t.s < 1.05) {
      setT({ s: 1, x: 0, y: 0 });
    }
  };

  return (
    <dialog
      ref={dialog}
      onCancel={onClose}
      className="fixed inset-0 z-[80] flex flex-col bg-iron/95"
      aria-label={`${alt} (zoom)`}
    >
      <div className="flex items-center justify-between p-3 text-ivory">
        <span aria-live="polite" className="font-mono text-xs text-ash">
          {many
            ? `${index + 1} / ${images.length}`
            : "Pinch or double-tap to zoom"}
        </span>
        <button
          type="button"
          aria-label="Close zoom"
          onClick={onClose}
          className="rounded-full bg-charcoal p-3"
        >
          <X size={22} />
        </button>
      </div>

      <div
        ref={box}
        className="relative min-h-0 flex-1 touch-none select-none overflow-hidden"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onWheel={(e) => {
          const s = clamp(t.s - e.deltaY * 0.002, 1, MAX);
          setT(limit(s, t.x, t.y));
        }}
      >
        <img
          src={images[index]}
          alt={alt}
          draggable={false}
          className="h-full w-full object-contain"
          style={{
            transform: `translate(${t.x}px, ${t.y}px) scale(${t.s})`,
          }}
        />
      </div>

      {many && index > 0 && (
        <button
          type="button"
          aria-label="Previous photo"
          onClick={() => setIndex((i) => i - 1)}
          className="absolute left-2 top-1/2 z-10 -translate-y-1/2 rounded-full bg-charcoal/90 p-2 text-ivory"
        >
          <ChevronLeft size={22} />
        </button>
      )}
      {many && index < images.length - 1 && (
        <button
          type="button"
          aria-label="Next photo"
          onClick={() => setIndex((i) => i + 1)}
          className="absolute right-2 top-1/2 z-10 -translate-y-1/2 rounded-full bg-charcoal/90 p-2 text-ivory"
        >
          <ChevronRight size={22} />
        </button>
      )}
    </dialog>
  );
}
