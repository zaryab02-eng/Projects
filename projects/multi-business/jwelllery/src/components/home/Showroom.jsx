import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Reveal from "../Reveal";
import SplitReveal from "../SplitReveal";
import { gsap } from "../../lib/gsap";
import { prefersReduced } from "../../lib/device";
import { showroom } from "../../data/showroom";

const two = (n) => String(n).padStart(2, "0");

// One photo in an arched "doorway" frame. If the file is missing, a quiet drawing of an arched doorway shows instead.
// --sp (-1 to 1) is how far the card is from the centre; the picture slides inside its frame by that much.
function Card({ photo, index, ratio, widthClass, offsetClass }) {
  const [ok, setOk] = useState(true);
  return (
    <figure
      className={`sr-card relative shrink-0 snap-center ${widthClass} ${offsetClass}`}
    >
      <div
        className="origin-bottom will-change-transform"
        style={{ transform: "scale(var(--sc,1))", opacity: "var(--op,1)" }}
      >
        <div
          className={`relative overflow-hidden rounded-t-[999px] bg-smoke ${ratio}`}
        >
          {ok ? (
            <img
              src={photo.src}
              alt={photo.alt}
              loading="lazy"
              decoding="async"
              draggable="false"
              onError={() => setOk(false)}
              className="absolute inset-y-0 h-full w-[116%] max-w-none select-none object-cover will-change-transform"
              style={{
                left: "-8%",
                transform: "translate3d(calc(var(--sp,0) * -6%),0,0)",
              }}
            />
          ) : (
            <svg
              viewBox="0 0 200 250"
              className="absolute inset-0 h-full w-full"
              preserveAspectRatio="xMidYMid slice"
              aria-hidden="true"
            >
              <defs>
                <radialGradient id="sr-bg" cx="50%" cy="40%" r="80%">
                  <stop offset="0" stopColor="#241d0f" />
                  <stop offset="1" stopColor="#0b0a08" />
                </radialGradient>
              </defs>
              <rect width="200" height="250" fill="url(#sr-bg)" />
              <g
                fill="none"
                stroke="#C9A24B"
                strokeWidth="1.1"
                opacity="0.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M60 190V105a40 40 0 0 1 80 0v85" />
                <path d="M72 190V108a28 28 0 0 1 56 0v82" />
                <path d="M50 190h100M100 80V62" />
              </g>
            </svg>
          )}
          <span className="pointer-events-none absolute inset-0 rounded-t-[999px] ring-1 ring-inset ring-gold/25" />
        </div>
        <figcaption className="mt-4 flex items-center gap-3 text-[0.66rem] uppercase tracking-[0.2em] text-cream/60">
          <span className="font-serif text-[0.95rem] tracking-normal text-gold">
            {two(index + 1)}
          </span>
          <span className="h-px w-6 bg-gold/40" />
          <span className="min-w-0">{photo.caption}</span>
        </figcaption>
      </div>
    </figure>
  );
}

export default function Showroom() {
  const strip = useRef(null);
  const bar = useRef(null);
  const hint = useRef(null);
  const [a, b, c] = showroom.photos;

  // cards rise in one after another when the strip comes into view
  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(gsap.utils.toArray(".sr-card", strip.current), {
        autoAlpha: 0,
        y: 80,
        duration: 1,
        ease: "power3.out",
        stagger: 0.12,
        scrollTrigger: { trigger: strip.current, start: "top 85%", once: true },
      });
    });
    return () => mm.revert();
  }, []);

  // sliding pictures, centre card full size, progress line, and dragging with the mouse
  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    const reduce = prefersReduced();
    const cards = [...el.querySelectorAll(".sr-card")];
    let raf = 0;

    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const mid = r.left + r.width / 2;
      if (!reduce) {
        cards.forEach((card) => {
          const cr = card.getBoundingClientRect();
          const d = (cr.left + cr.width / 2 - mid) / (r.width * 0.6);
          const sp = Math.max(-1.5, Math.min(1.5, d));
          const k = Math.min(1, Math.abs(sp));
          card.style.setProperty("--sp", sp.toFixed(3));
          card.style.setProperty("--sc", (1 - 0.07 * k).toFixed(3));
          card.style.setProperty("--op", (1 - 0.45 * k).toFixed(3));
        });
      }
      const max = el.scrollWidth - el.clientWidth;
      const v = max > 0 ? el.scrollLeft / max : 0;
      if (bar.current)
        bar.current.style.transform = `scaleX(${Math.max(0.05, v).toFixed(3)})`;
      if (hint.current)
        hint.current.style.opacity = el.scrollLeft > 30 ? "0" : "1";
    };
    const req = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    // mouse drag (computers). Phones and trackpads already scroll sideways by themselves.
    let down = false;
    let moved = false;
    let sx = 0;
    let sl = 0;
    const onDown = (e) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      down = true;
      moved = false;
      sx = e.clientX;
      sl = el.scrollLeft;
    };
    const onMove = (e) => {
      if (!down) return;
      const dx = e.clientX - sx;
      if (Math.abs(dx) > 4 && !moved) {
        moved = true;
        el.style.scrollSnapType = "none";
      }
      if (moved) el.scrollLeft = sl - dx;
    };
    const onUp = () => {
      if (!down) return;
      down = false;
      el.style.scrollSnapType = "";
    };
    const onClick = (e) => {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
        moved = false;
      }
    };

    update();
    el.addEventListener("scroll", req, { passive: true });
    window.addEventListener("resize", req);
    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    el.addEventListener("click", onClick, true);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("scroll", req);
      window.removeEventListener("resize", req);
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      el.removeEventListener("click", onClick, true);
    };
  }, []);

  return (
    <section
      id="showroom"
      className="relative scroll-mt-16 overflow-hidden border-t border-gold/15 py-24 md:py-36"
    >
      {/* words */}
      <div className="mx-auto grid max-w-[1200px] gap-8 px-5 text-center sm:px-6 md:grid-cols-12 md:items-end md:gap-8 md:px-10 md:text-left">
        <div className="md:col-span-6">
          <Reveal as="p" className="eyebrow">
            {showroom.eyebrow}
          </Reveal>
          <SplitReveal
            as="h2"
            delay={80}
            className="title-lg mt-5 font-serif text-cream"
          >
            {showroom.headingA}{" "}
            <em className="gold-text">{showroom.headingEm}</em>
          </SplitReveal>
          <div className="mx-auto mt-7 w-20 hairline md:mx-0 md:mt-8" />
        </div>
        <div className="body-text mx-auto max-w-md space-y-4 md:col-span-5 md:col-start-8 md:mx-0">
          {showroom.paragraphs.map((t, i) => (
            <Reveal key={i} as="p" delay={100 + i * 80}>
              {t}
            </Reveal>
          ))}
        </div>
      </div>

      {/* the strip: swipe sideways */}
      <div
        ref={strip}
        tabIndex={0}
        role="region"
        aria-label="Showroom photos"
        data-cursor
        className="no-scrollbar mt-12 flex snap-x snap-mandatory items-start gap-5 overflow-x-auto px-[13vw] pb-2 sm:px-[24vw] md:mt-16 md:gap-8 md:px-10 lg:px-[max(2.5rem,calc((100vw-1200px)/2+2.5rem))]"
      >
        <Card
          photo={a}
          index={0}
          ratio="aspect-[4/5]"
          widthClass="w-[74vw] sm:w-[52vw] md:w-[32vw] lg:w-[24rem]"
          offsetClass=""
        />
        <Card
          photo={b}
          index={1}
          ratio="aspect-[4/5]"
          widthClass="w-[74vw] sm:w-[52vw] md:w-[32vw] lg:w-[24rem]"
          offsetClass="mt-10 md:mt-16"
        />
        <Card
          photo={c}
          index={2}
          ratio="aspect-[3/2]"
          widthClass="w-[86vw] sm:w-[64vw] md:w-[44vw] lg:w-[34rem]"
          offsetClass="mt-3 md:mt-6"
        />
        <a
          href="#visit"
          className="sr-card group relative mt-8 flex aspect-[4/5] w-[60vw] shrink-0 snap-center flex-col items-center justify-center rounded-t-[999px] border border-gold/40 px-6 text-center transition-colors duration-500 hover:bg-gold/10 sm:w-[40vw] md:w-[20rem]"
        >
          <span className="eyebrow">Gorakhpur</span>
          <span className="mt-4 font-serif text-[clamp(2rem,1.4rem+2vw,2.8rem)] leading-none text-cream">
            Come <em className="gold-text">in</em>
          </span>
          <span className="mt-5 text-[0.68rem] uppercase tracking-[0.22em] text-gold-light">
            {showroom.linkText}
          </span>
          <span className="mt-6 flex h-11 w-11 items-center justify-center rounded-full border border-gold/50 text-gold-light transition-transform duration-500 group-hover:translate-x-1">
            →
          </span>
        </a>
      </div>

      {/* progress line + hint */}
      <div className="mx-auto mt-8 flex max-w-[1200px] items-center gap-5 px-5 sm:px-6 md:px-10">
        <span
          ref={hint}
          className="w-24 shrink-0 text-[0.64rem] uppercase tracking-[0.24em] text-cream/55 transition-opacity duration-500"
        >
          <span className="md:hidden">Swipe</span>
          <span className="hidden md:inline">Drag</span>{" "}
          <span aria-hidden="true">→</span>
        </span>
        <div className="relative h-px flex-1 bg-gold/20">
          <div
            ref={bar}
            className="absolute inset-y-0 left-0 w-full origin-left bg-gold"
            style={{ transform: "scaleX(0.05)" }}
          />
        </div>
      </div>
    </section>
  );
}
