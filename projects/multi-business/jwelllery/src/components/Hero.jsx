import useMedia from "../lib/useMedia";
import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "../lib/gsap";
import { JewelHero } from "./JewelSlot";
import { site } from "../config/site";
import { introRemaining, nav } from "../lib/intro";
import { canWebGL } from "../lib/device";

// A tall section with a sticky screen inside. As you scroll through it, the ring (drawn by the 3D layer)
// grows from small to large, turns to show its stone, and the words change beside it.
export default function Hero() {
  const root = useRef(null);
  const [ringVisible, setRingVisible] = useState(false);
  useLayoutEffect(() => {
    const show = () => setRingVisible(true);
    window.addEventListener("heroready", show);
    return () => window.removeEventListener("heroready", show);
  }, []);
  const [logoOk, setLogoOk] = useState(true);
  const reduce = useMedia("(prefers-reduced-motion: reduce), (max-height: 360px)") || !canWebGL();
  const wait = useRef(
    Math.max(introRemaining(), nav.navigated ? 0.5 : 0),
  ).current;

  useLayoutEffect(() => {
    if (reduce) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const q = gsap.utils.selector(root);

      // 1. the opening (time based)
      gsap
        .timeline({ delay: wait, defaults: { ease: "power3.out" } })
        .from(q(".h-logo"), { opacity: 0, y: 16, duration: 1.4 }, 0)
        .from(
          q(".h-eyebrow"),
          { opacity: 0, letterSpacing: "0.24em", duration: 1.8 },
          0.2,
        )
        .from(
          q(".h-l1"),
          { yPercent: 115, duration: 1.6, ease: "expo.out" },
          0.35,
        )
        .from(
          q(".h-l2"),
          { yPercent: 115, duration: 1.6, ease: "expo.out" },
          0.6,
        )
        .from(
          q(".h-rule"),
          { scaleX: 0, duration: 1.3, ease: "power3.inOut" },
          1,
        )
        .from(q(".h-sub"), { opacity: 0, y: 10, duration: 1.1 }, 1.25)
        .from(q(".h-cue"), { opacity: 0, duration: 1.1 }, 1.6)
        .from(q(".h-halo-wrap"), { opacity: 0, duration: 2 }, 0.25);

      // 2. the scroll story (progress 0 to 1 across the whole tall section)
      gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.6,
          },
        })
        .to(q(".h-title"), { opacity: 0, y: -48, duration: 0.18 }, 0.04)
        .to(q(".hero-engraving"), { opacity: 0, duration: .16 }, .04)
        .to(q(".h-cue-wrap"), { autoAlpha: 0, duration: 0.06 }, 0)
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
      className={`relative ${reduce ? "min-h-[100svh]" : "h-[295svh]"}`}
    >
      {canWebGL() && <JewelHero piece="engagement" delay={reduce ? 0 : wait + 0.25} />}

      <div
        className={`${reduce ? "relative min-h-[100svh]" : "sticky top-0 h-[100svh]"} overflow-hidden`}
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_52%,#17120a_0%,#0a0908_66%)]" />

        {/* soft gold light and a thin orbit line behind the ring */}
        <div className="h-halo-wrap pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-halo h-[min(86vw,78svh)] w-[min(86vw,78svh)] rounded-full bg-[radial-gradient(circle,rgba(201,162,75,0.13)_0%,transparent_62%)]" />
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
              strokeOpacity="0.25"
              strokeWidth="0.3"
            />
            {!reduce && <circle r="1" fill="#F6E7B4">
              <animateMotion
                dur="18s"
                repeatCount="indefinite"
                path="M2,100 a98,30 0 1,0 196,0 a98,30 0 1,0 -196,0"
              />
            </circle>}
          </svg>
        </div>

        {!ringVisible && <svg aria-hidden="true" viewBox="0 0 120 152" className="hero-engraving" fill="none" stroke="#c9a24b">
          <path d="M5 146V61a55 55 0 01110 0v85z M11 146V61a49 49 0 0198 0v85" opacity=".5"/>
          <path d="M32 66l12-14h32l12 14-28 34z M32 66h56M44 52l16 48 16-48M49 66l11-14 11 14"/>
        </svg>}
        {/* the name */}
        <div className="h-title absolute inset-x-0 flex flex-col items-center px-4 text-center">
          {logoOk && (
            <img
              src="/logo.png"
              alt=""
              onError={() => setLogoOk(false)}
              className="h-logo"
            />
          )}
          <p className="h-eyebrow eyebrow">{site.tagline}</p>
          <h1 className="hero-name font-serif">
            <span className="block overflow-hidden pb-[0.12em]">
              <span className="h-l1 gold-text block">{site.nameLine1}</span>
            </span>
            <span className="block overflow-hidden pb-[0.1em] text-[0.76em] italic text-cream/90">
              <span className="h-l2 block">{site.nameLine2}</span>
            </span>
          </h1>
          <div className="h-rule mt-5 w-24 origin-center hairline md:mt-6" />
        </div>

        {/* words that appear beside the ring while you scroll (DRAFT wording: show it to the owner) */}
        <div className="pointer-events-none absolute inset-x-6 bottom-[17%] md:inset-x-auto md:bottom-0 md:left-[6vw] md:top-0 md:flex md:max-w-[min(24rem,30vw)] md:items-center">
          <div className="cap-a invisible text-center md:text-left">
            <p className="eyebrow">The details</p>
            <h2 className="mt-3 font-serif text-[1.7rem] leading-tight text-cream sm:text-3xl md:mt-4 md:text-[clamp(2rem,3.2vw,2.8rem)]">
              Metal, purity and weight
            </h2>
            <p className="body-text mt-3 [@media(max-height:700px)]:hidden md:mt-4">
              Explore the details of each design, set out
              plainly.
            </p>
          </div>
        </div>
        <div className="pointer-events-none absolute inset-x-6 bottom-[17%] md:inset-x-auto md:bottom-0 md:right-[6vw] md:top-0 md:flex md:max-w-[min(24rem,30vw)] md:items-center">
          <div className="cap-b invisible text-center md:text-right">
            <p className="eyebrow">Fine stones</p>
            <h2 className="mt-3 font-serif text-[1.7rem] leading-tight text-cream sm:text-3xl md:mt-4 md:text-[clamp(2rem,3.2vw,2.8rem)]">
              Made to catch the <em className="gold-text">light.</em>
            </h2>
            <p className="body-text mt-3 [@media(max-height:700px)]:hidden md:mt-4">
              Look closely at the setting. See how the light changes as
              the ring turns.
            </p>
          </div>
        </div>

        {/* location + scroll cue */}
        <div className="h-cue-wrap absolute inset-x-0 bottom-5 flex flex-col items-center md:bottom-6">
          <p className="h-sub px-4 text-center caption tracking-[0.1em] text-cream/70">
            Ghantaghar, Gopi Gali, Gorakhpur
          </p>
          <a
            href="#story"
            className="h-cue mt-5 flex flex-col items-center gap-3 text-[var(--label)] uppercase tracking-[0.3em] text-cream/60 transition-colors hover:text-gold [@media(max-height:620px)]:hidden"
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
