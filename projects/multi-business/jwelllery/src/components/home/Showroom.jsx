import { useLayoutEffect, useRef, useState } from "react";
import Reveal from "../Reveal";
import SplitReveal from "../SplitReveal";
import { gsap } from "../../lib/gsap";
import { showroom } from "../../data/showroom";

// One photo. If the file is missing, a quiet drawing of an arched doorway shows instead.
function Photo({
  photo,
  ratio = "aspect-[4/5]",
  className = "",
  caption = true,
}) {
  const [ok, setOk] = useState(true);
  return (
    <figure className={className}>
      <Reveal>
        <div className="unveil">
          <div
            className={`unveil-inner relative overflow-hidden bg-smoke ${ratio}`}
          >
            {ok ? (
              <img
                src={photo.src}
                alt={photo.alt}
                loading="lazy"
                onError={() => setOk(false)}
                className="absolute inset-0 h-full w-full object-cover"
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
            <span className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-gold/20" />
          </div>
        </div>
      </Reveal>
      {caption && (
        <figcaption className="mt-3 hidden text-[0.62rem] uppercase tracking-[0.22em] text-cream/45 md:block">
          {photo.caption}
        </figcaption>
      )}
    </figure>
  );
}

export default function Showroom() {
  const root = useRef(null);
  const [a, b, c] = showroom.photos;

  // photos drift at slightly different speeds as you scroll, which gives the block depth
  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray("[data-speed]", root.current).forEach((el) => {
        const sp = parseFloat(el.dataset.speed);
        gsap.fromTo(
          el,
          { yPercent: -sp },
          {
            yPercent: sp,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section
      ref={root}
      id="showroom"
      className="relative scroll-mt-16 overflow-hidden border-t border-gold/15 px-6 py-28 md:px-10 md:py-48"
    >
      <div className="mx-auto max-w-[1200px]">
        <div className="grid grid-cols-1 gap-y-16 md:grid-cols-12 md:gap-x-8 md:gap-y-0">
          {/* words */}
          <div className="min-w-0 md:col-span-5 md:col-start-8 md:row-start-1 md:pt-10">
            <Reveal as="p" className="eyebrow">
              {showroom.eyebrow}
            </Reveal>
            <SplitReveal
              as="h2"
              delay={120}
              className="mt-5 font-serif text-4xl leading-[1.1] text-cream [text-wrap:balance] md:text-5xl"
            >
              {showroom.headingA}{" "}
              <em className="gold-text">{showroom.headingEm}</em>
            </SplitReveal>
            <div className="mt-8 w-20 hairline" />
            <div className="mt-8 space-y-5 text-[1.02rem] leading-[1.85] text-cream/75">
              {showroom.paragraphs.map((t, i) => (
                <Reveal key={i} as="p" delay={150 + i * 100}>
                  {t}
                </Reveal>
              ))}
            </div>
            <Reveal delay={400} className="mt-9">
              <a href="#visit" className="btn-gold">
                {showroom.linkText}
              </a>
            </Reveal>
          </div>

          <div className="min-w-0 md:col-span-6 md:col-start-1 md:row-span-2 md:row-start-1">
            <div data-speed="3">
              <Photo photo={a} className="w-[88%] md:w-full" />
            </div>
          </div>

          <div className="relative z-10 -mt-24 min-w-0 md:col-span-3 md:col-start-9 md:row-start-2 md:mt-24 md:self-start">
            <div data-speed="7">
              <Photo photo={b} className="ml-auto w-[58%] md:ml-0 md:w-full" />
            </div>
          </div>

          <div className="min-w-0 md:col-span-5 md:col-start-3 md:row-start-3 md:mt-20">
            <div data-speed="4">
              <Photo
                photo={c}
                ratio="aspect-[3/2]"
                className="w-[78%] md:w-full"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
