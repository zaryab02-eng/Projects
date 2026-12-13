import { isSampleImage } from "../lib/catalog";
import { createPortal } from "react-dom";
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

import { pieceFor, seedOf } from "../data/models3d";

const MAX_ZOOM = 4;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// radius of a circle that, centred on (cx, cy), covers the whole screen
const coverR = (cx, cy) =>
  Math.hypot(
    Math.max(cx, window.innerWidth - cx),
    Math.max(cy, window.innerHeight - cy),
  ) + 24;

// origin = { rect, src }: where the photo was on the page.
// Opening: a gold ring pulses from the tap, the dark viewer opens as a circle from that spot, the photo flies
// from its tile to the centre, a soft shine crosses it, the words rise in, and a small 3D ring flies in
// and settles on the photo's top-right corner. Closing plays the same in reverse.
export default function Lightbox({
  product,
  categoryLabel,
  onClose,
  origin = null,
}) {
  const [phone] = useState(() => matchMedia("(max-width: 767px), (pointer: coarse)").matches);
  const [ringReady, setRingReady] = useState(() => !phone || prefersReduced());
  const slides = product.images?.length ? product.images : [null];
  const total = slides.length;

  const [failed, setFailed] = useState({});
  const [opener] = useState(() => document.activeElement);
  const exit = useRef(null);
  const finishEntrance = useRef(null);
  const [ratios, setRatios] = useState({});
  const words = product.name.split(" ");
  const specs = [
    ["Metal", product.metal],
    ["Purity", product.purity],
    ["Weight", product.weight],
  ].filter(([, value]) => value);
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
    ctl.hide = zoomed || closing.current;
    window.dispatchEvent(new Event("jewelchange"));
  }, [zoomed, ctl]);
  useEffect(() => {
    ctl.key = index;
    window.dispatchEvent(new Event("jewelchange"));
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
      if (animate && !prefersReduced()) {
        gsap.to(z, {
          s: 1,
          x: 0,
          y: 0,
          duration: 0.5,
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
      if (!img.naturalWidth) return;
      finishEntrance.current?.();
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
        duration: prefersReduced() ? 0 : 0.38,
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
        finishEntrance.current?.();
        resetZoom(false);
        if (!instant) stage.current.classList.add("changing-photo");
        idx.current = n;
        setIndex(n);
      }
      gsap.killTweensOf(el, "scrollLeft");
      if (instant || prefersReduced()) el.scrollLeft = n * el.clientWidth;
      else
        gsap.to(el, {
          scrollLeft: n * el.clientWidth,
          duration: 0.48,
          ease: "power3.out",
        });
    },
    [total, resetZoom],
  );

  /* ---------------- touch / mouse gestures ---------------- */
  const onDown = (e) => {
    if (e.target.closest("button, a")) return;
    if (closing.current || (total === 1 && !imgs.current[idx.current]?.naturalWidth)) return;
    gsap.killTweensOf(zoom.current);
    stage.current.setPointerCapture?.(e.pointerId);
    ptrs.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    gsap.killTweensOf(track.current, "scrollLeft");
    if (ptrs.current.size === 2) {
      if (!imgs.current[idx.current]?.naturalWidth) return;
      const [a, b] = [...ptrs.current.values()];
      pinch.current = {
        d: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)),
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
      if (!e.ctrlKey || !imgs.current[idx.current]?.naturalWidth) return;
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
  const flyTo = (from) => {
    const c = document.createElement("img");
    c.src = origin.src;
    c.alt = "";
    Object.assign(c.style, {
      position: "fixed",
      zIndex: "5",
      objectFit: "cover",
      pointerEvents: "none",
      outline: "1px solid rgba(201,162,75,0.45)",
      left: `${from.left}px`,
      top: `${from.top}px`,
      width: `${from.width}px`,
      height: `${from.height}px`,
    });
    root.current.appendChild(c);
    return { el: c };
  };

  // Keep model setup and shader compilation out of the phone photo transition.
  useEffect(() => {
    if (ringReady) return;
    const timer = setTimeout(() => {
      if (!closing.current) setRingReady(true);
    }, 650);
    return () => clearTimeout(timer);
  }, [ringReady]);

  useLayoutEffect(() => {
    lockScroll();
    const app = document.getElementById("root");
    app.inert = true;
    top.current.querySelector("[data-close]").focus({ preventScroll: true });
    const gallery = track.current;
    const reduce = prefersReduced();
    const first = imgs.current[0];
    const rect = origin?.rect;
    const cx = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const cy = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;
    const R = coverR(cx, cy);
    const detail = gsap.utils.selector(bottom.current);
    let clone = null;
    let pulse = null;
    let sheen = null;
    let tl = null;
    let illustrationIntro = null;
    let dead = false;

    if (reduce) {
      gsap.set([bg.current, top.current, bottom.current], { opacity: 1 });
    } else {
      // the dark viewer opens as a circle growing from the tapped piece
      gsap.set(bg.current, {
        ...(phone ? { opacity: 0 } : { opacity: 1, clipPath: `circle(0px at ${cx}px ${cy}px)` }),
      });
      gsap.set(top.current, { opacity: 0, y: -12 });

      tl = gsap.timeline();
      tl.to(
        bg.current,
        phone ? { opacity: 1, duration: .34, ease: "power2.out" } : {
          clipPath: `circle(${R}px at ${cx}px ${cy}px)`,
          duration: .74,
          ease: "power3.inOut",
          onComplete: () => gsap.set(bg.current, { clearProps: "clipPath" }),
        },
        0,
      )
        .to(
          top.current,
          { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" },
          0.35,
        )
        .fromTo(detail(".viewer-word"),
          { yPercent: 115 },
          { yPercent: 0, duration: .68, stagger: .065, ease: "expo.out" }, .34)

        .fromTo(detail(".viewer-copy"),
          { clipPath: "inset(0% 0% 100% 0%)", y: 8 },
          { clipPath: "inset(0% 0% 0% 0%)", y: 0, duration: .57, ease: "power3.out" }, .82)
        .fromTo(detail("a"),
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: .43, ease: "power2.out" }, .96);

      // a thin gold ring pulses out from the tap
      if (specs.length) {
        tl.fromTo(detail(".viewer-specs"),
          { scaleX: 0 },
          { scaleX: 1, duration: .55, ease: "power3.inOut" }, .4)
          .fromTo(detail(".viewer-specs > div"),
            { opacity: 0, y: 12 },
            { opacity: 1, y: 0, stagger: .075, duration: .45, ease: "power3.out" }, .72);
      }

      pulse = document.createElement("div");
      Object.assign(pulse.style, {
        position: "fixed",
        zIndex: "4",
        left: `${cx}px`,
        top: `${cy}px`,
        width: "90px",
        height: "90px",
        marginLeft: "-45px",
        marginTop: "-45px",
        borderRadius: "9999px",
        border: "1px solid rgba(232,210,154,0.8)",
        pointerEvents: "none",
      });
      root.current.appendChild(pulse);
      gsap.fromTo(
        pulse,
        { scale: 0.3, opacity: 0.9 },
        {
          scale: 5,
          opacity: 0,
          duration: 1.05,
          ease: "power2.out",
          onComplete: () => pulse && pulse.remove(),
        },
      );

      if (rect && origin.src && first) {
        first.style.opacity = "0";
        const f = flyTo(rect);
        clone = f.el;
        const land = () => {
          if (dead) return;
          first.style.opacity = "1";
          clone.remove();
          // one soft shine crosses the photo as it lands
          const t = first.getBoundingClientRect();
          if (!t.width) return;
          sheen = document.createElement("div");
          Object.assign(sheen.style, {
            position: "fixed",
            zIndex: "6",
            left: `${t.left}px`,
            top: `${t.top}px`,
            width: `${t.width}px`,
            height: `${t.height}px`,
            overflow: "hidden",
            pointerEvents: "none",
          });
          const bar = document.createElement("div");
          Object.assign(bar.style, {
            position: "absolute",
            inset: "0",
            background:
              "linear-gradient(105deg, transparent 38%, rgba(255,244,205,0.3) 50%, transparent 62%)",
          });
          sheen.appendChild(bar);
          root.current.appendChild(sheen);
          gsap.fromTo(
            bar,
            { xPercent: -130 },
            {
              xPercent: 130,
              duration: .9,
              ease: "power2.inOut",
              onComplete: () => sheen && sheen.remove(),
            },
          );
        };
        (async () => {
          try {
            await first.decode?.();
          } catch {
            /* ignore */
          }
          if (dead) return;
          if (!first.naturalWidth) return finishEntrance.current?.();
          // Measure the destination after the decoded image has set the stage ratio.
          await new Promise(requestAnimationFrame);
          if (dead) return;
          const t = first.getBoundingClientRect();
          if (!t.width) {
            first.style.opacity = "1";
            clone.remove();
            return;
          }
          // Lay out at the final size once, then move only the composited image.
          gsap.set(clone, {
            left: t.left, top: t.top, width: t.width, height: t.height,
            x: cx - t.left - t.width / 2,
            y: cy - t.top - t.height / 2,
            scaleX: rect.width / t.width,
            scaleY: rect.height / t.height,
            rotation: phone ? 0 : -3,
            force3D: true,
          });
          gsap.to(clone, {
            x: 0, y: 0, scaleX: 1, scaleY: 1, rotation: 0,
            duration: phone ? .52 : .82,
            ease: phone ? "power2.out" : "expo.inOut",
            onComplete: land,
          });
        })();
      } else {
        // Resize and swipe can interrupt scrolling. Keep the reveal off the scroll track.
        illustrationIntro = gsap.fromTo(gallery.firstElementChild, {
          opacity: .35, scale: .94, y: 24,
        }, {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: .64,
          delay: .18,
          ease: "power3.out",
          clearProps: "transform,opacity",
        });
      }
    }

    finishEntrance.current = () => {
      dead = true;
      if (closing.current) tl?.kill();
      else tl?.progress(1).kill();
      gsap.killTweensOf(gallery);
      illustrationIntro?.progress(1);
      if (clone) {
        gsap.killTweensOf(clone);
        clone.remove();
      }
      if (sheen) {
        gsap.killTweensOf(sheen.firstChild);
        sheen.remove();
      }
      if (first) first.style.opacity = "";
    };
    return () => {
      app.inert = false;
      opener?.focus?.({ preventScroll: true });
      exit.current?.kill();
      illustrationIntro?.revert();
      if (sheen) gsap.killTweensOf(sheen.firstChild);
      dead = true;
      tl?.kill();
      if (clone) {
        gsap.killTweensOf(clone);
        clone.remove();
      }
      if (pulse) {
        gsap.killTweensOf(pulse);
        pulse.remove();
      }
      if (sheen) sheen.remove();
      if (first) first.style.opacity = "";
      gsap.killTweensOf(zoom.current);
      gsap.killTweensOf(gallery);
      unlockScroll();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    finishEntrance.current?.();
    ctl.hide = true; // the ring fades away first
    const first = imgs.current[0];
    if (prefersReduced()) return onClose();
    const rect = origin?.rect;
    const tl = gsap.timeline({ onComplete: onClose });
    exit.current = tl;
    tl.to(top.current, { opacity: 0, duration: .22 }, 0)
      .to(bottom.current, { opacity: 0, y: 12, duration: .25, ease: "power2.in" }, 0);
    const arrows = root.current.querySelectorAll(".arrow");
    if (arrows.length) tl.to(arrows, { opacity: 0, duration: .2 }, 0);
    if (
      idx.current === 0 &&
      rect &&
      origin.src &&
      first?.naturalWidth &&
      first.getBoundingClientRect().width
    ) {
      resetZoom(false);
      const from = first.getBoundingClientRect();
      const f = flyTo(from);
      first.style.opacity = "0";
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const R = coverR(cx, cy);
      tl.to(stage.current, { opacity: 0, duration: 0.25 }, 0);
      tl.to(
        f.el,
        {
          x: cx - from.left - from.width / 2,
          y: cy - from.top - from.height / 2,
          scaleX: rect.width / from.width,
          scaleY: rect.height / from.height,
          duration: .63,
          ease: "expo.inOut",
        },
        0.1,
      );
      // the dark viewer closes back into the piece as a shrinking circle
      if (phone) tl.to(bg.current, { opacity: 0, duration: .44 }, .25);
      else tl.fromTo(
        bg.current,
        { clipPath: `circle(${R}px at ${cx}px ${cy}px)` },
        {
          clipPath: `circle(0px at ${cx}px ${cy}px)`,
          duration: .64,
          ease: "power3.inOut",
        },
        0.2,
      );
    } else {
      tl.to(stage.current, { opacity: 0, duration: 0.35 }, 0.05);
      tl.to(bg.current, { opacity: 0, duration: 0.45 }, 0.15);
    }
  }, [onClose, origin, resetZoom, ctl, phone]);

  useEffect(() => {
    const key = (e) => {
      if (closing.current) return;
      if (e.key === "Tab") {
        const buttons = root.current.querySelectorAll("button:enabled, a[href]");
        const first = buttons[0], last = buttons[buttons.length - 1];
        if (document.activeElement === (e.shiftKey ? first : last)) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus();
        }
      }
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

  return createPortal(
    <div
      ref={root}
      className="fixed inset-0 z-50 flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      <div ref={bg} className={`absolute inset-0 ${phone ? "bg-night" : "bg-night/95 backdrop-blur-xl"}`} />

      <div
        ref={top}
        className="relative z-10 flex items-center justify-between px-5 py-1 md:px-10"
      >
        <p className="label text-gold">
          {isSampleImage(slides[index]) ? "Sample design" : categoryLabel}
        </p>
        {slides[index] && !failed[index] && (
          <button className="label min-h-11 text-gold-light" onClick={() => {
            const r = imgs.current[idx.current].getBoundingClientRect();
            zoomAt(r.left + r.width / 2, r.top + r.height / 2);
          }}>{zoomed ? "Reset zoom" : "Zoom"}</button>
        )}
        <button
          onClick={close}
          className="label min-h-11 text-cream/80 transition-colors hover:text-gold"
          data-close
        >
          Close ✕
        </button>
      </div>

      <div className="viewer-layout">
      <div
        ref={stage}
        style={{ "--photo-height": `${78 / (ratios[index] || .8)}vw` }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        className={`viewer-stage relative min-h-0 touch-none select-none overflow-hidden ${zoomed ? "cursor-move" : ""}`}
      >
        <div ref={track} className="flex h-full overflow-x-hidden">
          {slides.map((src, i) => (
            <div
              key={i}
              aria-hidden={index !== i}
              className="viewer-slide relative flex h-full w-full shrink-0 items-center justify-center"
            >
              {src && !failed[i] ? (
                <img
                  ref={(el) => (imgs.current[i] = el)}
                  src={src}
                  decoding="async"
                  onError={() => {
                    setFailed(prev => ({ ...prev, [i]: true }));
                    requestAnimationFrame(() => window.dispatchEvent(new Event("jewelchange")));
                  }}
                  onLoad={({ currentTarget: img }) => {
                    const ratio = img.naturalWidth / img.naturalHeight;
                    setRatios(prev => ({ ...prev, [i]: ratio }));
                    requestAnimationFrame(() => window.dispatchEvent(new Event("jewelchange")));
                  }}
                  alt={isSampleImage(src) ? `Illustration of ${product.name}` : `${product.name} - photo ${i + 1}`}
                  className="max-h-full max-w-[78%] object-contain will-change-transform md:max-w-[90%]"
                  draggable="false"
                />
              ) : (
                <div
                  ref={(el) => (imgs.current[i] = el)}
                  className="relative aspect-[4/5] h-full max-w-[78%] overflow-hidden will-change-transform"
                >
                  <span className="viewer-note">{failed[i] ? "Photo unavailable" : "Illustration"}</span>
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
              className="arrow absolute left-0 md:left-3 top-1/2 flex h-11 w-11 text-2xl -translate-y-1/2 items-center justify-center border border-gold/40 text-gold-light transition hover:bg-gold hover:text-night disabled:opacity-20 md:flex"
              aria-label="Previous photo"
            >
              ‹
            </button>
            <button
              onClick={() => goTo(index + 1)}
              disabled={index === total - 1}
              className="arrow absolute right-0 md:right-3 top-1/2 flex h-11 w-11 text-2xl -translate-y-1/2 items-center justify-center border border-gold/40 text-gold-light transition hover:bg-gold hover:text-night disabled:opacity-20 md:flex"
              aria-label="Next photo"
            >
              ›
            </button>
          </>
        )}
      </div>

      <div
        ref={bottom}
        className="viewer-info relative z-10 overflow-y-auto"
        data-lenis-prevent
      >
        {total > 1 && (
          <p className="caption text-gold-light tabular-nums" role="status">
            <span className="sr-only">Photo </span>{index + 1} / {total}
          </p>
        )}
        <h2 className="viewer-name font-serif text-cream" aria-label={product.name}>
          {words.map((word, i) => (
            <span key={i} className="inline-block overflow-hidden align-top">
              <span className="viewer-word inline-block">{word}</span>
              {i < words.length - 1 && " "}
            </span>
          ))}
        </h2>
        <dl className="viewer-specs">
          {specs.map(([label, value]) => (
            <div key={label}>
              <dt className="label text-gold">{label}</dt>
              <dd className={label === "Metal" ? "font-serif capitalize text-cream" : "font-serif text-cream"}>{value}</dd>
            </div>
          ))}
        </dl>
        <div className="viewer-copy">
          {product.description && (
            <p className="text-cream/85">{product.description}</p>
          )}
        </div>
        <a
          href={whatsappLink(
            `Hello, I would like to know more about "${product.name}" from ${site.fullName}.`,
          )}
          target="_blank"
          rel="noreferrer"
          className="btn-gold"
        >
          Enquire on WhatsApp
        </a>
      </div>

      </div>

      {/* the small ring that flies in diagonally and settles on the photo's top-right corner */}
      {ringReady && <JewelWear
        piece={pieceFor(product)}
        seed={seedOf(product.id)}
        delay={prefersReduced() ? 0.1 : phone ? 0 : 0.45}
        getEl={() => imgs.current[idx.current]}
        ctl={ctl}
      />}
    </div>,
    document.body,
  );
}
