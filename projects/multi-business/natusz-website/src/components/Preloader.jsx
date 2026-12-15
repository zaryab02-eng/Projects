import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion } from "../lib/gsap";
import { isReady, markReady } from "../lib/ready";
import { useLocation } from "react-router-dom";
import Logo from "./Logo";

// useLayoutEffect warns when the page is pre-rendered, so use a plain effect there.
const useIsoLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/** Short opening curtain, shown once per browser session. Purely visual. */
export default function Preloader() {
  // Always starts "not done" so the pre-rendered HTML and the first browser render match.
  const { pathname } = useLocation();
  const [done, setDone] = useState(false);
  const root = useRef(null);

  useIsoLayoutEffect(() => {
    if (done) return;
    // Already seen in this session: remove the curtain before the first paint.
    if (isReady()) {
      setDone(true);
      return;
    }
    // Home opens with its own live SVG bloom.
    if (pathname === "/" || prefersReducedMotion()) {
      markReady();
      setDone(true);
      return;
    }

    const ctx = gsap.context(() => {
      gsap.set(root.current, { visibility: "visible" });
      const tl = gsap.timeline({
        onComplete: () => {
          markReady();
          setDone(true);
        },
      });
      tl.fromTo(
        ".pl-logo",
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.32, ease: "power3.out" },
      )
        .fromTo(
          ".pl-bar",
          { scaleX: 0 },
          { scaleX: 1, duration: 0.38, ease: "power2.inOut" },
          0.1,
        )
        .to(
          ".pl-logo, .pl-bar",
          { opacity: 0, duration: 0.12, ease: "power2.in" },
          "+=0",
        )
        .to(root.current, {
          yPercent: -100,
          duration: 0.38,
          ease: "power4.inOut",
        });
    }, root);
    return () => {
      ctx.revert();
    };
  }, [done, pathname]);

  if (done) return null;
  return (
    <div
      ref={root}
      className="invisible fixed inset-0 z-[100] flex flex-col items-center justify-center gap-8 bg-ink"
      aria-hidden="true"
    >
      <Logo
        layout="stacked"
        tone="light"
        className="pl-logo h-40 w-auto sm:h-52"
      />
      <div className="h-px w-40 overflow-hidden bg-white/10">
        <div className="pl-bar h-full origin-left bg-brand" />
      </div>
    </div>
  );
}
