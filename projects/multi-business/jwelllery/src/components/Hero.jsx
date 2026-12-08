import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "../lib/gsap";
import { JewelHero } from "./JewelSlot";
import { site } from "../config/site";
import { introRemaining, nav } from "../lib/intro";
import { prefersReduced } from "../lib/device";

// A tall section with a sticky screen inside. As you scroll through it, the ring (drawn by the 3D layer)
// grows from small to large, turns to show its stone, and the words change beside it.
export default function Hero() {
  const root = useRef(null);
  const [logoOk, setLogoOk] = useState(true);
  const reduce = useRef(prefersReduced()).current;
  const wait = useRef(
    Math.max(introRemaining(), nav.navigated ? 0.55 : 0),
  ).current;

  useLayoutEffect(() => {
    if (reduce) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const q = gsap.utils.selector(root);

      // 1. the opening (time based)
      gsap
        .timeline({ delay: wait, defaults: { ease: "power3.out" } })
        .from(q(".h-logo"), { opacity: 0, y: 16, duration: 1.6 }, 0)
        .from(
          q(".h-eyebrow"),
          { opacity: 0, letterSpacing: "0.6em", duration: 2 },
          0.2,
        )
        .from(
          q(".h-l1"),
          { yPercent: 115, duration: 1.8, ease: "expo.out" },
          0.4,
        )
        .from(
          q(".h-l2"),
          { yPercent: 115, duration: 1.8, ease: "expo.out" },
          0.7,
        )
        .from(
          q(".h-rule"),
          { scaleX: 0, duration: 1.5, ease: "power3.inOut" },
          1.1,
        )
        .from(q(".h-sub"), { opacity: 0, y: 10, duration: 1.2 }, 1.4)
        .from(q(".h-cue"), { opacity: 0, duration: 1.2 }, 1.8)
        .from(q(".h-halo-wrap"), { opacity: 0, duration: 2.4 }, 0.3);

      // 2. the scroll story (progress 0 to 1 across the whole tall section)
      gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.7,
          },
        })
        .to(q(".h-title"), { opacity: 0, y: -48, duration: 0.18 }, 0.04)
        .to(q(".h-cue-wrap"), { opacity: 0, duration: 0.06 }, 0)
        .to(q(".h-halo"), { scale: 1.5, duration: 0.6 }, 0)
        .fromTo(q(".h-orbit"), { rotate: -18 }, { rotate: 150, duration: 1 }, 0)
        .fromTo(
          q(".cap-a"),
          { autoAlpha: 0, y: 36 },
          { autoAlpha: 1, y: 0, duration: 0.1 },
          0.3,
        )
        .to(q(".cap-a"), { autoAlpha: 0, y: -36, duration: 0.08 }, 0.58)
        .fromTo(
          q(".cap-b"),
          { autoAlpha: 0, y: 36 },
          { autoAlpha: 1, y: 0, duration: 0.1 },
          0.7,
        )
        .to(q(".cap-b"), { autoAlpha: 0, y: -36, duration: 0.07 }, 0.88)
        .to({}, { duration: 0.001 }, 0.999);
    });
    return () => mm.revert();
  }, [wait, reduce]);

  return (
    <section
      ref={root}
      className={`relative ${reduce ? "min-h-[100svh]" : "h-[330svh]"}`}
    >
      <JewelHero delay={wait + 0.9} />

      <div
        className={`${reduce ? "relative min-h-[100svh]" : "sticky top-0 h-[100svh]"} overflow-hidden`}
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_52%,#1d170a_0%,#060606_66%)]" />

        {/* soft gold light and a thin orbit line behind the ring */}
        <div className="h-halo-wrap pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-halo h-[min(86vw,78svh)] w-[min(86vw,78svh)] rounded-full bg-[radial-gradient(circle,rgba(201,162,75,0.2)_0%,transparent_62%)]" />
        </div>
        <div
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
          aria-hidden="true"
        >
          <svg viewBox="0 0 200 200" className="h-orbit w-[min(150vw,128svh)]">
            <ellipse
              cx="100"
              cy="100"
              rx="98"
              ry="30"
              fill="none"
              stroke="#C9A24B"
              strokeOpacity="0.3"
              strokeWidth="0.3"
            />
            <circle r="1" fill="#F6E7B4">
              <animateMotion
                dur="18s"
                repeatCount="indefinite"
                path="M2,100 a98,30 0 1,0 196,0 a98,30 0 1,0 -196,0"
              />
            </circle>
          </svg>
        </div>

        {/* the name */}
        <div className="h-title absolute inset-x-0 top-0 flex flex-col items-center px-6 pt-24 text-center">
          {logoOk && (
            <img
              src="/logo.png"
              alt=""
              onError={() => setLogoOk(false)}
              className="h-logo mb-5 hidden h-14 w-auto [@media(min-height:960px)]:block md:h-16"
            />
          )}
          <p className="h-eyebrow eyebrow">{site.tagline}</p>
          <h1 className="mt-5 font-serif font-medium leading-[1.06] text-[2rem] sm:text-5xl md:text-[3.4rem] lg:text-[4rem]">
            <span className="block overflow-hidden pb-[0.12em]">
              <span className="h-l1 gold-text block">{site.nameLine1}</span>
            </span>
            <span className="block overflow-hidden pb-[0.1em] text-[0.56em] italic text-cream/90">
              <span className="h-l2 block">{site.nameLine2}</span>
            </span>
          </h1>
          <div className="h-rule mt-6 w-24 origin-center hairline" />
        </div>

        {/* words that appear beside the ring while you scroll (DRAFT wording: show it to the owner) */}
        <div className="pointer-events-none absolute inset-x-6 bottom-[14%] md:inset-x-auto md:bottom-0 md:left-[7vw] md:top-0 md:flex md:max-w-[22rem] md:items-center">
          <div className="cap-a invisible text-center md:text-left">
            <p className="eyebrow">Pure gold</p>
            <h2 className="mt-4 font-serif text-3xl leading-tight text-cream md:text-[2.6rem]">
              Weighed, tested, <em className="gold-text">honest.</em>
            </h2>
            <p className="mt-4 text-[0.95rem] leading-[1.8] text-cream/70">
              Every piece is shown with its metal, purity and weight, stated
              plainly.
            </p>
          </div>
        </div>
        <div className="pointer-events-none absolute inset-x-6 bottom-[14%] md:inset-x-auto md:bottom-0 md:right-[7vw] md:top-0 md:flex md:max-w-[22rem] md:items-center">
          <div className="cap-b invisible text-center md:text-right">
            <p className="eyebrow">Fine stones</p>
            <h2 className="mt-4 font-serif text-3xl leading-tight text-cream md:text-[2.6rem]">
              Made to catch the <em className="gold-text">light.</em>
            </h2>
            <p className="mt-4 text-[0.95rem] leading-[1.8] text-cream/70">
              Settings are chosen so the stone is seen first, for every day or
              for the one day.
            </p>
          </div>
        </div>

        {/* location + scroll cue */}
        <div className="h-cue-wrap absolute inset-x-0 bottom-6 flex flex-col items-center">
          <p className="h-sub text-[0.78rem] tracking-[0.12em] text-cream/65">
            Ghantaghar, Gopi Gali, Gorakhpur
          </p>
          <a
            href="#story"
            className="h-cue mt-6 flex flex-col items-center gap-3 text-[0.6rem] uppercase tracking-[0.3em] text-cream/55 transition-colors hover:text-gold"
          >
            Scroll
            <span className="relative block h-10 w-px overflow-hidden bg-gold/20">
              <span className="cue-line absolute inset-0 bg-gold" />
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
