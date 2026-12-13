import useMedia from "../../lib/useMedia";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Reveal from "../Reveal";
import SplitReveal from "../SplitReveal";
import Placeholder from "../Placeholder";
import Lightbox from "../Lightbox";
import { gsap } from "../../lib/gsap";
import { scrollToY } from "../../lib/lenis";
import { getCatalog, categoryName, isSampleImage } from "../../lib/catalog";
import { preloadImages } from "../../lib/preload";

// How much scrolling each step of the story gets (screen heights x 100). Bigger = slower story.
const UNIT = 84;

// Timing of the story, in "story units". The first piece is already on screen when the section pins,
// so it starts leaving almost at once (no dead scroll). Every later piece comes in, holds, and leaves.
const IN = 0.42; // a piece coming in
const OUT = 0.3; // a piece leaving
const HOLD = 0.36; // a piece standing still
const OUT_FIRST = 0.1; // when the first piece starts leaving
const A1 = OUT_FIRST + OUT - 0.14; // when piece 2 starts coming in (overlaps the first one leaving)
const STEP = IN + HOLD + OUT - 0.14; // distance between pieces
const inAt = (i) => A1 + (i - 1) * STEP;
const outAt = (i) => (i === 0 ? OUT_FIRST : inAt(i) + IN + HOLD);
// On phones release the sticky section as the final detail finishes appearing.
const lengthOf = (n, phone) =>
  n > 1 ? inAt(n - 1) + IN + (phone ? 0.21 : 0.55) : (phone ? 0.1 : 0.7);

const SHOW = "inset(0% 0% 0% 0%)";
const HIDE_BOTTOM = "inset(100% 0% 0% 0%)"; // picture not yet shown (it grows up from the bottom)
const HIDE_TOP = "inset(0% 0% 100% 0%)"; // picture wiped away upward

const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const two = (n) => String(n).padStart(2, "0");

function Details({ product }) {
  const rows = [
    ["Metal", cap(product.metal)],
    ["Purity", product.purity],
    ["Weight", product.weight],
  ].filter(([, v]) => v);
  if (!rows.length) return null;
  return (
    <dl className="flex justify-center gap-7 md:justify-start md:gap-9">
      {rows.map(([k, v]) => (
        <div key={k}>
          <dt className="label text-gold">
            {k}
          </dt>
          <dd className="mt-1 font-serif text-[1.1rem] text-cream md:text-[1.3rem]">
            {v}
          </dd>
        </div>
      ))}
    </dl>
  );
}

// One piece. In the story, all pieces sit on top of each other and the scroll swaps them.
function Slide({ product, index, categories, onOpen, reduce }) {
  const btn = useRef(null);
  const flip = index % 2 === 1;
  const open = () => onOpen(product, btn.current.getBoundingClientRect(), cover);
  const [failed, setFailed] = useState(false);
  const cover = !failed && product.images?.[0];
  const label = product.images?.length > 1 ? "View photos" : "View piece";

  return (
    <div
      className={`f-layer ${
        reduce
          ? "relative flex min-h-[70svh] items-center py-10"
          : `absolute inset-0 flex items-center ${index > 0 ? "invisible" : ""}`
      }`}
    >
      {/* big outlined number behind everything */}
      <div
        className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden opacity-40"
        aria-hidden="true"
      >
        <span className="f-num outline-num select-none font-serif leading-none text-[min(70vw,42svh)] md:text-[min(34vw,64svh)]">
          {two(index + 1)}
        </span>
      </div>

      <div className="relative mx-auto grid w-full max-w-[1200px] grid-cols-1 items-center justify-items-center gap-6 px-5 pb-16 pt-[4.5rem] sm:px-6 md:grid-cols-12 md:justify-items-stretch md:gap-8 md:px-10 md:pb-12 md:pt-16">
        {/* the arch picture */}
        <div
          className={`f-arch-wrap md:col-span-5 md:row-start-1 md:justify-self-center ${
            flip ? "md:col-start-8" : "md:col-start-1"
          }`}
        >
          <div className="relative w-[min(33svh,70vw)] md:w-[min(49svh,34vw,27rem)]">
            <span className="f-frame pointer-events-none absolute -inset-2.5 rounded-t-[999px] border border-gold/35 md:-inset-3.5" />
            <button
              ref={btn}
              type="button"
              onClick={open}
              onPointerEnter={() => preloadImages(product.images)}
              aria-label={`View ${product.name}`}
              className="group relative block aspect-[4/5] w-full overflow-hidden rounded-t-[999px] bg-smoke"
            >
              <div className="f-clip h-full w-full">
                <div className="f-pic h-full w-full will-change-transform">
                  {cover ? (
                    <img
                      src={cover}
                      data-necklace={product.category === "necklaces" && isSampleImage(cover) || undefined}
                      onError={() => setFailed(true)}
                      alt={isSampleImage(cover) ? `Illustration of ${product.name}` : product.name}
                      loading={index < 2 ? "eager" : "lazy"}
                      decoding="async"
                      className="h-full w-full object-cover transition duration-[900ms] group-hover:scale-105"
                    />
                  ) : (
                    <Placeholder
                      category={product.category}
                      metal={product.metal}
                    />
                  )}
                </div>
              </div>
              <span className="pointer-events-none absolute inset-0 rounded-t-[999px] ring-1 ring-inset ring-gold/25" />
              <span className="f-fade pointer-events-none absolute inset-x-0 bottom-4 flex justify-center md:hidden">
                <span className="bg-night/70 px-4 py-2 label text-gold-light backdrop-blur">
                  {label}
                </span>
              </span>
            </button>
          </div>
        </div>

        {/* the words */}
        <div
          className={`f-txt text-center md:col-span-5 md:text-left ${
            flip ? "md:col-start-1 md:row-start-1" : "md:col-start-7"
          }`}
        >
          <p className="f-fade eyebrow">
            {categoryName(categories, product.category)}{isSampleImage(cover) && " · Sample"}
          </p>
          <h3 className="title-md mt-2 font-serif text-cream md:mt-3">
            <span className="block overflow-hidden pb-[0.14em]">
              <span className="f-name block">{product.name}</span>
            </span>
          </h3>
          <div className="f-fade mx-auto mt-4 w-14 hairline md:mx-0 md:mt-6 md:w-16" />
          <p className="f-fade body-text mx-auto mt-4 max-w-md overflow-hidden [-webkit-box-orient:vertical] [-webkit-line-clamp:2] [display:-webkit-box] [@media(max-height:640px)]:hidden md:mx-0 md:mt-6 md:overflow-visible md:[display:block]">
            {product.story ?? product.description}
          </p>
          <div className="f-fade mt-5 md:mt-8">
            <Details product={product} />
          </div>
          <div className="f-fade mt-8 hidden md:block">
            <button type="button" onClick={open} className="btn-gold">
              {label}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Featured() {
  const { categories, products } = useMemo(getCatalog, []);
  const items = useMemo(
    () => products.filter((p) => p.featured).slice(0, 4),
    [products],
  );
  const N = items.length;
  const phone = useMedia("(max-width: 767px)");
  const total = lengthOf(N, phone);
  const [open, setOpen] = useState(null);
  const [active, setActive] = useState(0);
  const wrap = useRef(null);
  const trigger = useRef(null);
  const reduce = useMedia("(prefers-reduced-motion: reduce), (max-height: 360px), (max-width: 767px) and (max-height: 530px)");

  useLayoutEffect(() => {
    if (reduce || N === 0) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const layers = gsap.utils.toArray(".f-layer", wrap.current);

      // The story: scroll progress 0 to 1 over the tall section.
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: wrap.current,
          start: "top top",
          end: "bottom bottom",
          scrub: phone ? 0.18 : 0.65,
          onUpdate: (self) => {
            const t = self.progress * total;
            let a = 0;
            for (let i = 1; i < N; i++) if (t >= inAt(i) + 0.2) a = i;
            setActive((p) => (p === a ? p : a));
          },
        },
      });
      trigger.current = tl.scrollTrigger;

      layers.forEach((layer, i) => {
        const $ = gsap.utils.selector(layer);
        const clip = $(".f-clip")[0];
        const pic = $(".f-pic")[0];
        const frame = $(".f-frame")[0];
        const num = $(".f-num")[0];
        const name = $(".f-name")[0];
        const fades = $(".f-fade");
        const dir = i % 2 ? 1 : -1;

        // coming in (the first piece is already there)
        if (i > 0) {
          const s = inAt(i);
          tl.fromTo(
            layer,
            { autoAlpha: 0 },
            { autoAlpha: 1, duration: 0.04 },
            s,
          )
            .fromTo(
              clip,
              { clipPath: HIDE_BOTTOM },
              { clipPath: SHOW, duration: IN, ease: "power2.out" },
              s,
            )
            .fromTo(
              pic,
              { scale: 1.17 },
              { scale: 1, duration: IN + 0.06, ease: "power2.out" },
              s,
            )
            .fromTo(
              frame,
              { opacity: 0, scale: 0.9 },
              { opacity: 1, scale: 1, duration: 0.32, ease: "power2.out" },
              s + 0.06,
            )
            .fromTo(
              num,
              { opacity: 0, xPercent: dir * 30 },
              { opacity: 1, xPercent: 0, duration: 0.4, ease: "power2.out" },
              s + 0.04,
            )
            .fromTo(
              name,
              { yPercent: 115 },
              { yPercent: 0, duration: 0.3, ease: "power3.out" },
              s + 0.14,
            )
            .fromTo(
              fades,
              { opacity: 0, y: 26 },
              {
                opacity: 1,
                y: 0,
                duration: 0.26,
                stagger: phone ? 0.04 : 0.05,
                ease: "power2.out",
              },
              s + 0.16,
            );
        }

        // going out (the last piece stays)
        if (i < N - 1) {
          const o = outAt(i);
          tl.fromTo(
            clip,
            { clipPath: SHOW },
            {
              clipPath: HIDE_TOP,
              duration: OUT,
              ease: "power2.in",
              immediateRender: false,
            },
            o,
          )
            .to(
              pic,
              { scale: 1.12, yPercent: -6, duration: OUT, ease: "power2.in" },
              o,
            )
            .to(frame, { opacity: 0, scale: 1.06, duration: OUT - 0.06 }, o)
            .to(
              num,
              { opacity: 0, xPercent: -dir * 30, duration: OUT - 0.04 },
              o,
            )
            .to(
              name,
              { yPercent: -115, duration: OUT - 0.08, ease: "power2.in" },
              o,
            )
            .to(
              fades,
              { opacity: 0, y: -20, duration: 0.2, stagger: 0.03 },
              o - 0.02,
            )
            .to(layer, { autoAlpha: 0, duration: 0.02 }, o + OUT + 0.01);
        }
      });

      // makes the timeline exactly as long as planned
      tl.to({}, { duration: 0.001 }, total);

      // the first piece arrives as the story comes into view
      const first = layers[0];
      const st = {
        trigger: wrap.current,
        start: "top 75%",
        once: true,
      };
      gsap.fromTo(
        first.querySelector(".f-arch-wrap"),
        { y: 70, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 1.2,
          ease: "power3.out",
          scrollTrigger: st,
        },
      );
      gsap.fromTo(
        first.querySelector(".f-txt"),
        { y: 40, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 1.1,
          delay: 0.2,
          ease: "power3.out",
          scrollTrigger: st,
        },
      );
    });
    return () => mm.revert();
  }, [N, reduce, total, phone]);

  if (N === 0) return null;

  const jump = (i) => {
    const st = trigger.current;
    if (!st) return;
    const t = i === 0 ? 0.02 : inAt(i) + 0.55;
    scrollToY(st.start + (t / total) * (st.end - st.start));
  };

  return (
    <section id="signature" className="relative scroll-mt-16">
      <div className="mx-auto max-w-[1200px] px-5 pb-10 pt-4 text-center sm:px-6 md:px-10 md:pb-14">
        <Reveal as="p" className="eyebrow">
          Signature pieces
        </Reveal>
        <SplitReveal
          as="h2"
          delay={100}
          className="title-lg mt-5 font-serif text-cream"
        >
          Chosen with <em className="gold-text">care</em>
        </SplitReveal>
        <div className="mx-auto mt-7 w-16 hairline md:mt-8" />
      </div>

      <div
        ref={wrap}
        style={reduce ? undefined : { height: `${total * UNIT + 100}svh` }}
      >
        <div
          className={reduce ? "" : "sticky top-0 h-[100svh] overflow-hidden"}
        >
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,rgba(201,162,75,0.07),transparent_62%)]" />

          {items.map((p, i) => (
            <Slide
              key={p.id}
              product={p}
              index={i}
              reduce={reduce}
              categories={categories}
              onOpen={(product, rect, cover) =>
                setOpen({
                  product,
                  origin: { rect, src: cover },
                })
              }
            />
          ))}

          {!reduce && (
            <div className="absolute inset-x-0 bottom-4 z-10 flex items-center justify-center gap-4 md:bottom-7">
              <span className="font-serif text-[0.95rem] tracking-[0.2em] text-gold-light tabular-nums">
                {two(active + 1)}
                <span className="text-cream/70"> / {two(N)}</span>
              </span>
              <div className="flex items-center">
                {items.map((p, i) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => jump(i)}
                    aria-current={active === i ? "step" : undefined}
                    aria-label={`Show ${p.name}`}
                    className="group flex h-11 w-11 items-center justify-center"
                  >
                    <span
                      className={`block h-px transition-all duration-500 ${
                        i === active
                          ? "w-8 bg-gold"
                          : "w-4 bg-cream/30 group-hover:bg-cream/60"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <Reveal className="px-5 pb-24 pt-14 text-center md:pb-40 md:pt-24">
        <Link to="/collection" className="btn-gold">
          View the full collection
        </Link>
      </Reveal>

      {open && (
        <Lightbox
          product={open.product}
          origin={open.origin}
          categoryLabel={categoryName(categories, open.product.category)}
          onClose={() => setOpen(null)}
        />
      )}
    </section>
  );
}
