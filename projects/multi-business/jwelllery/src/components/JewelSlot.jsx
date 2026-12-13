import { useEffect, useRef } from "react";
import { registerSlot } from "../lib/slots";

// HERO ring: place anywhere inside the hero <section>. The ring follows that section's scroll progress.
export function JewelHero({ piece = "royal", delay = 0.8 }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current.closest("section");
    return registerSlot({
      el,
      piece,
      mode: "hero",
      seed: 0,
      readyAt: performance.now() + delay * 1000,
    });
  }, [piece, delay]);
  return <span ref={ref} aria-hidden="true" className="hidden" />;
}

// WEAR: used by the photo viewer. A ring flies up from the bottom of the screen, growing, and settles
// on the top-right corner of the element returned by getEl(). ctl = { hide, key } is a small object the
// viewer updates: hide = fade the ring away, key = which photo is showing (the ring flies in again for each).
export function JewelWear({ piece, seed = 0.5, delay = 1, getEl, ctl }) {
  useEffect(() => {
    const proxy = {
      isLoading: () => {
        const el = getEl();
        return el?.tagName === "IMG" && !el.naturalWidth;
      },
      getBoundingClientRect: () => {
        const el = getEl();
        return el
          ? el.getBoundingClientRect()
          : {
              left: 0,
              right: 0,
              top: -9999,
              bottom: -9999,
              width: 0,
              height: 0,
            };
      },
    };
    return registerSlot({
      el: proxy,
      piece,
      mode: "hook",
      seed,
      ctl,
      readyAt: performance.now() + delay * 1000,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [piece, seed, delay]);
  return null;
}
