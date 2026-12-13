import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "../lib/gsap";
import { SHOW_INTRO, INTRO_SECONDS, startIntro } from "../lib/intro";
import { lockScroll, unlockScroll } from "../lib/lenis";
import { site } from "../config/site";

// Logo + a gold line that draws, then the screen lifts away. Shows once per visit.
export default function Loader() {
  const root = useRef(null);
  const [done, setDone] = useState(!SHOW_INTRO);
  const [logoOk, setLogoOk] = useState(true);

  useLayoutEffect(() => {
    if (!SHOW_INTRO) return;
    startIntro();
    lockScroll();
    const q = gsap.utils.selector(root);
    const tl = gsap.timeline({
      onComplete: () => {
        unlockScroll();
        setDone(true);
      },
    });
    tl.from(q(".l-logo"), { opacity: 0, scale: 0.9, y: 14, duration: 1.1, ease: "power3.out" }, 0.1)
      .from(q(".l-tag"), { opacity: 0, letterSpacing: "0.23em", duration: 0.8, ease: "power3.out" }, 0.35)
      .fromTo(q(".l-line"), { scaleX: 0 }, { scaleX: 1, duration: 0.96, ease: "power2.inOut" }, 0.3)
      .to(q(".l-content"), { opacity: 0, y: -10, duration: 0.45, ease: "power2.in" }, INTRO_SECONDS - 0.95)
      .to(root.current, { yPercent: -100, duration: 0.95, ease: "expo.inOut" }, INTRO_SECONDS - 0.9);
    return () => {
      tl.revert();
      unlockScroll();
    };
  }, []);

  if (done) return null;
  return (
    <div ref={root} className="fixed inset-0 z-[100] flex items-center justify-center bg-night" aria-hidden="true">
      <div className="l-content flex flex-col items-center px-6 text-center">
        {logoOk ? (
          <img src="/logo.png" alt="" onError={() => setLogoOk(false)} className="l-logo h-24 w-auto md:h-28" />
        ) : (
          <svg viewBox="0 0 64 64" className="l-logo h-16 w-16">
            <path d="M32 12 46 26 32 52 18 26Z M18 26h28" fill="none" stroke="#C9A24B" strokeWidth="2.5" strokeLinejoin="round" />
          </svg>
        )}
        <p className="l-tag eyebrow mt-7">{site.tagline}</p>
        <div className="l-line mt-8 h-px w-40 origin-left bg-gradient-to-r from-transparent via-gold to-transparent md:w-56" />
      </div>
    </div>
  );
}
