import { useRef } from "react";
import { Link } from "react-router-dom";
import { Asterisk } from "lucide-react";
import { gsap } from "../lib/gsap";
import { useIsoLayoutEffect } from "../lib/useIsoLayoutEffect";

export default function Marquee({ items }) {
  const strip = useRef(null);
  const firstRow = useRef(null);

  useIsoLayoutEffect(() => {
    const el = strip.current;
    const row = firstRow.current;
    const motion = gsap.matchMedia();
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      // Advance the native scroller so a swipe and autoplay share one position.
      let touching = false;
      let resumeAt = 0;
      let fraction = 0;
      const mouse = window.matchMedia("(hover: hover)");
      const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) gsap.ticker.add(advance);
        else gsap.ticker.remove(advance);
      });
      observer.observe(el);

      function advance(_, delta) {
        if (
          touching ||
          performance.now() < resumeAt ||
          (mouse.matches && el.matches(":hover")) ||
          el.matches(":focus-within")
        )
          return;
        const width = row.offsetWidth;
        if (!width) return;
        fraction += Math.min(delta, 80) * 0.038;
        const pixels = Math.floor(fraction);
        fraction -= pixels;
        if (pixels) el.scrollLeft = (el.scrollLeft + pixels) % width;
      }
      function start() {
        touching = true;
      }
      function resume() {
        touching = false;
        resumeAt = performance.now() + 1200;
      }
      el.addEventListener("touchstart", start, { passive: true });
      el.addEventListener("touchend", resume);
      el.addEventListener("touchcancel", resume);
      return () => {
        observer.disconnect();
        gsap.ticker.remove(advance);
        el.removeEventListener("touchstart", start);
        el.removeEventListener("touchend", resume);
        el.removeEventListener("touchcancel", resume);
      };
    });
    return () => motion.revert();
  }, []);

  return (
    <nav
      ref={strip}
      aria-label="Browse categories"
      className="marquee no-scrollbar flex overflow-x-auto bg-ink text-paper"
    >
      {[false, true].map((duplicate) => (
        <div
          key={String(duplicate)}
          ref={duplicate ? null : firstRow}
          aria-hidden={duplicate}
          className={`marquee-track flex min-w-full shrink-0 justify-evenly ${duplicate ? "motion-reduce:hidden" : ""}`}
        >
          {items.map((item) => (
            <Link
              key={item.id}
              to={`/products?category=${encodeURIComponent(item.id)}`}
              tabIndex={duplicate ? -1 : 0}
              className="flex items-center gap-8 whitespace-nowrap py-6 pl-8 font-display text-xl hover:text-teal-200 sm:text-2xl"
            >
              {item.name}
              <Asterisk className="text-teal-300" strokeWidth={1.3} />
            </Link>
          ))}
        </div>
      ))}
    </nav>
  );
}
