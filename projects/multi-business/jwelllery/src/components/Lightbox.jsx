import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import Placeholder from "./Placeholder";
import { JewelWear } from "./JewelSlot";
import { gsap } from "../lib/gsap";
import { lockScroll, unlockScroll } from "../lib/lenis";
import { prefersReduced } from "../lib/device";
import { site, whatsappLink } from "../config/site";
import { metaLine } from "../lib/catalog";
import { pieceFor, seedOf } from "../data/models3d";

const MAX_ZOOM = 4;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// origin = { rect, src }: where the photo was on the page. The photo grows out of that spot
// when the viewer opens and flies back into it when it closes.
// Once the photo has grown, a small 3D ring flies in diagonally and settles on its top-right corner.
export default function Lightbox({
  product,
  categoryLabel,
  onClose,
  origin = null,
}) {
  const slides = product.images?.length ? product.images : [null];
  const total = slides.length;

  const root = useRef(null);
  const bg = useRef(null);
  const top = useRef(null);
  const bottom = useRef(null);
  const stage = useRef(null);
  const track = useRef(null);
  const imgs = useRef([]);
  const idx = useRef(0);
  const closing = useRef(false);
  const zoom = useRef({ s: 1, x: 0, y: 0 });
  const ptrs = useRef(new Map());
  const drag = useRef(null);
  const pinch = useRef(null);
  const lastTap = useRef({ t: 0, x: 0, y: 0 });
  const ctl = useRef({ hide: false, key: 0 }).current; // talks to the 3D ring
  const [index, setIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    ctl.hide = zoomed;
  }, [zoomed, ctl]);
  useEffect(() => {
    ctl.key = index;
  }, [index, ctl]);

  /* ---------------- zoom ---------------- */
  const apply = useCallback(() => {
    const img = imgs.current[idx.current];
    if (!img) return;
    const z = zoom.current;
    img.style.transform = `translate3d(${z.x}px, ${z.y}px, 0) scale(${z.s})`;
  }, []);

  const clampPan = useCallback(() => {
    const img = imgs.current[idx.current];
    const z = zoom.current;
    if (!img) return;
    const mx = (img.offsetWidth * (z.s - 1)) / 2;
    const my = (img.offsetHeight * (z.s - 1)) / 2;
    z.x = clamp(z.x, -mx, mx);
    z.y = clamp(z.y, -my, my);
  }, []);

  const resetZoom = useCallback(
    (animate) => {
      const z = zoom.current;
      gsap.killTweensOf(z);
      if (animate) {
        gsap.to(z, {
          s: 1,
          x: 0,
          y: 0,
          duration: 0.45,
          ease: "power3.out",
          onUpdate: apply,
          onComplete: () => setZoomed(false),
        });
      } else {
        z.s = 1;
        z.x = 0;
        z.y = 0;
        apply();
        setZoomed(false);
      }
    },
    [apply],
  );

  const zoomAt = useCallback(
    (clientX, clientY) => {
      const img = imgs.current[idx.current];
      const z = zoom.current;
      if (!img) return;
      if (z.s > 1.05) return resetZoom(true);
      const r = img.getBoundingClientRect();
      const s = 2.6;
      const tx = (r.left + r.width / 2 - clientX) * (s - 1);
      const ty = (r.top + r.height / 2 - clientY) * (s - 1);
      setZoomed(true);
      gsap.killTweensOf(z);
      gsap.to(z, {
        s,
        x: tx,
        y: ty,
        duration: 0.5,
        ease: "power3.out",
        onUpdate: () => {
          clampPan();
          apply();
        },
      });
    },
    [apply, clampPan, resetZoom],
  );

  /* ---------------- moving between photos ---------------- */
  const goTo = useCallback(
    (i, instant = false) => {
      const el = track.current;
      if (!el) return;
      const n = clamp(i, 0, total - 1);
      if (n !== idx.current) {
        resetZoom(false);
        idx.current = n;
        setIndex(n);
      }
      gsap.killTweensOf(el);
      if (instant) el.scrollLeft = n * el.clientWidth;
      else
        gsap.to(el, {
          scrollLeft: n * el.clientWidth,
          duration: 0.75,
          ease: "power3.out",
        });
    },
    [total, resetZoom],
  );

  /* ---------------- touch / mouse gestures ---------------- */
  const onDown = (e) => {
    if (e.target.closest("button, a")) return;
    stage.current.setPointerCapture?.(e.pointerId);
    ptrs.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    gsap.killTweensOf(track.current);
    if (ptrs.current.size === 2) {
      const [a, b] = [...ptrs.current.values()];
      pinch.current = {
        d: Math.hypot(a.x - b.x, a.y - b.y),
        s: zoom.current.s,
      };
      drag.current = null;
    } else {
      drag.current = {
        sx: e.clientX,
        sy: e.clientY,
        scroll: track.current.scrollLeft,
        px: zoom.current.x,
        py: zoom.current.y,
        t: performance.now(),
        moved: false,
      };
    }
  };

  const onMove = (e) => {
    if (!ptrs.current.has(e.pointerId)) return;
    ptrs.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const z = zoom.current;
    if (ptrs.current.size === 2 && pinch.current) {
      const [a, b] = [...ptrs.current.values()];
      z.s = clamp(
        (pinch.current.s * Math.hypot(a.x - b.x, a.y - b.y)) / pinch.current.d,
        1,
        MAX_ZOOM,
      );
      clampPan();
      apply();
      setZoomed(z.s > 1.02);
      return;
    }
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    if (Math.abs(dx) + Math.abs(dy) > 6) d.moved = true;
    if (z.s > 1.02) {
      z.x = d.px + dx;
      z.y = d.py + dy;
      clampPan();
      apply();
    } else {
      const max = (total - 1) * track.current.clientWidth;
      track.current.scrollLeft = clamp(d.scroll - dx, 0, max);
    }
  };

  const onUp = (e) => {
    if (!ptrs.current.has(e.pointerId)) return;
    ptrs.current.delete(e.pointerId);
    const z = zoom.current;
    if (pinch.current) {
      if (ptrs.current.size < 2) pinch.current = null;
      if (z.s < 1.05) resetZoom(true);
      drag.current = null;
      return;
    }
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    const dx = e.clientX - d.sx;
    const w = track.current.clientWidth;
    if (z.s <= 1.02) {
      const fast = performance.now() - d.t < 280 && Math.abs(dx) > 40;
      if (d.moved && (Math.abs(dx) > w * 0.16 || fast))
        return goTo(idx.current + (dx < 0 ? 1 : -1));
      if (d.moved) return goTo(idx.current);
    }
    if (!d.moved) {
      // a tap: two quick taps zoom in and out
      const now = performance.now();
      const lt = lastTap.current;
      if (
        now - lt.t < 320 &&
        Math.hypot(e.clientX - lt.x, e.clientY - lt.y) < 30 &&
        slides[idx.current]
      ) {
        zoomAt(e.clientX, e.clientY);
        lastTap.current = { t: 0, x: 0, y: 0 };
      } else {
        lastTap.current = { t: now, x: e.clientX, y: e.clientY };
      }
    }
  };

  // trackpad pinch on computers
  useEffect(() => {
    const el = stage.current;
    const wheel = (e) => {
      if (!e.ctrlKey || !slides[idx.current]) return;
      e.preventDefault();
      const z = zoom.current;
      z.s = clamp(z.s * (1 - e.deltaY * 0.01), 1, MAX_ZOOM);
      if (z.s <= 1.02) {
        z.x = 0;
        z.y = 0;
      }
      clampPan();
      apply();
      setZoomed(z.s > 1.02);
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, [apply, clampPan, slides]);

  /* ---------------- opening and closing ---------------- */
  const flyTo = (from, to, onDone) => {
    const c = document.createElement("img");
    c.src = origin.src;
    c.alt = "";
    Object.assign(c.style, {
      position: "fixed",
      zIndex: "5",
      objectFit: "cover",
      pointerEvents: "none",
      left: `${from.left}px`,
      top: `${from.top}px`,
      width: `${from.width}px`,
      height: `${from.height}px`,
    });
    root.current.appendChild(c);
    return {
      el: c,
      go: () =>
        gsap.to(c, {
          left: to.left,
          top: to.top,
          width: to.width,
          height: to.height,
          duration: 1,
          ease: "expo.inOut",
          onComplete: onDone,
        }),
    };
  };

  useLayoutEffect(() => {
    lockScroll();
    const reduce = prefersReduced();
    const first = imgs.current[0];
    let clone = null;
    let tl = null;
    let dead = false;

    if (reduce) {
      gsap.set([bg.current, top.current, bottom.current], { opacity: 1 });
    } else {
      gsap.set(bg.current, { opacity: 0 });
      gsap.set([top.current, bottom.current], { opacity: 0, y: 14 });
      tl = gsap.timeline();
      tl.to(bg.current, { opacity: 1, duration: 0.6, ease: "power2.out" }, 0)
        .to(
          top.current,
          { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" },
          0.35,
        )
        .to(
          bottom.current,
          { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" },
          0.45,
        );

      if (origin?.rect && origin.src && first) {
        first.style.opacity = "0";
        const f = flyTo(origin.rect, origin.rect, null);
        clone = f.el;
        (async () => {
          try {
            await first.decode?.();
          } catch {
            /* ignore */
          }
          if (dead) return;
          const t = first.getBoundingClientRect();
          if (!t.width) {
            first.style.opacity = "1";
            clone.remove();
            return;
          }
          gsap.to(clone, {
            left: t.left,
            top: t.top,
            width: t.width,
            height: t.height,
            duration: 1,
            ease: "expo.inOut",
            onComplete: () => {
              first.style.opacity = "1";
              clone.remove();
            },
          });
        })();
      }
    }

    return () => {
      dead = true;
      tl?.kill();
      if (clone) {
        gsap.killTweensOf(clone);
        clone.remove();
      }
      if (first) first.style.opacity = "";
      gsap.killTweensOf(zoom.current);
      if (track.current) gsap.killTweensOf(track.current);
      unlockScroll();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    ctl.hide = true; // the ring fades away first
    const first = imgs.current[0];
    if (prefersReduced()) return onClose();
    const tl = gsap.timeline({ onComplete: onClose });
    tl.to([top.current, bottom.current], { opacity: 0, duration: 0.3 }, 0);
    tl.to(
      root.current.querySelectorAll(".arrow"),
      { opacity: 0, duration: 0.2 },
      0,
    );
    if (
      idx.current === 0 &&
      origin?.rect &&
      origin.src &&
      first &&
      first.getBoundingClientRect().width
    ) {
      resetZoom(false);
      const f = flyTo(first.getBoundingClientRect(), origin.rect, null);
      first.style.opacity = "0";
      tl.to(
        f.el,
        {
          left: origin.rect.left,
          top: origin.rect.top,
          width: origin.rect.width,
          height: origin.rect.height,
          duration: 0.85,
          ease: "expo.inOut",
        },
        0.15,
      );
      tl.to(bg.current, { opacity: 0, duration: 0.6, ease: "power2.in" }, 0.4);
    } else {
      tl.to(stage.current, { opacity: 0, duration: 0.35 }, 0.1);
      tl.to(bg.current, { opacity: 0, duration: 0.45 }, 0.2);
    }
  }, [onClose, origin, resetZoom, ctl]);

  useEffect(() => {
    const key = (e) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") goTo(idx.current + 1);
      if (e.key === "ArrowLeft") goTo(idx.current - 1);
    };
    const resize = () => goTo(idx.current, true);
    window.addEventListener("keydown", key);
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("resize", resize);
    };
  }, [close, goTo]);

  return (
    <div
      ref={root}
      className="fixed inset-0 z-50 flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      <div ref={bg} className="absolute inset-0 bg-night/95 backdrop-blur-xl" />

      <div
        ref={top}
        className="relative z-10 flex items-center justify-between px-5 py-4 md:px-10"
      >
        <p className="text-[0.65rem] uppercase tracking-[0.26em] text-gold/80">
          {categoryLabel}
        </p>
        {product.images?.length > 0 && (
          <p className="hidden text-[0.6rem] uppercase tracking-[0.22em] text-cream/35 md:block">
            Double-click or pinch to zoom
          </p>
        )}
        <button
          onClick={close}
          className="text-[0.7rem] uppercase tracking-[0.24em] text-cream/80 transition-colors hover:text-gold"
          autoFocus
        >
          Close ✕
        </button>
      </div>

      <div
        ref={stage}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        className={`relative min-h-0 flex-1 touch-none select-none overflow-hidden ${zoomed ? "cursor-move" : ""}`}
      >
        <div ref={track} className="flex h-full overflow-x-hidden">
          {slides.map((src, i) => (
            <div
              key={i}
              className="flex h-full w-full shrink-0 items-center justify-center px-10 py-8 md:px-24"
            >
              {src ? (
                <img
                  ref={(el) => (imgs.current[i] = el)}
                  src={src}
                  alt={`${product.name} - photo ${i + 1}`}
                  className="max-h-[80%] max-w-[78%] object-contain will-change-transform md:max-h-[88%] md:max-w-[70%]"
                  draggable="false"
                />
              ) : (
                <div
                  ref={(el) => (imgs.current[i] = el)}
                  className="aspect-[4/5] max-h-full w-[72%] overflow-hidden will-change-transform md:h-[84%] md:w-auto [@media(max-height:500px)]:h-[84%] [@media(max-height:500px)]:w-auto"
                >
                  <Placeholder
                    category={product.category}
                    metal={product.metal}
                    variant={i}
                  />
                </div>
              )}
            </div>
          ))}
        </div>

        {total > 1 && (
          <>
            <button
              onClick={() => goTo(index - 1)}
              disabled={index === 0}
              className="arrow absolute left-3 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center border border-gold/40 text-gold-light transition hover:bg-gold hover:text-night disabled:opacity-20 md:flex"
              aria-label="Previous photo"
            >
              ‹
            </button>
            <button
              onClick={() => goTo(index + 1)}
              disabled={index === total - 1}
              className="arrow absolute right-3 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center border border-gold/40 text-gold-light transition hover:bg-gold hover:text-night disabled:opacity-20 md:flex"
              aria-label="Next photo"
            >
              ›
            </button>
          </>
        )}
      </div>

      <div
        ref={bottom}
        className="relative z-10 px-5 pb-7 pt-4 text-center md:pb-9"
      >
        {total > 1 && (
          <div className="mb-4 flex justify-center gap-2" aria-hidden="true">
            {slides.map((_, i) => (
              <span
                key={i}
                className={`h-1 transition-all duration-500 ${i === index ? "w-7 bg-gold" : "w-2 bg-cream/25"}`}
              />
            ))}
          </div>
        )}
        <h3 className="font-serif text-2xl text-cream md:text-3xl">
          {product.name}
        </h3>
        <p className="mt-2 text-[0.7rem] uppercase tracking-[0.2em] text-gold-light">
          {metaLine(product)}
        </p>
        {product.description && (
          <p className="mx-auto mt-2 max-w-md text-sm text-cream/60">
            {product.description}
          </p>
        )}
        <a
          href={whatsappLink(
            `Hello, I would like to know more about "${product.name}" from ${site.fullName}.`,
          )}
          target="_blank"
          rel="noreferrer"
          className="btn-gold mt-5 !py-3.5"
        >
          Enquire on WhatsApp
        </a>
      </div>

      {/* the small ring that flies in diagonally and settles on the photo's top-right corner */}
      <JewelWear
        piece={pieceFor(product)}
        seed={seedOf(product.id)}
        delay={prefersReduced() ? 0.1 : 1.1}
        getEl={() => imgs.current[idx.current]}
        ctl={ctl}
      />
    </div>
  );
}
