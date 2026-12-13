import { useLayoutEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { gsap } from "../lib/gsap";
import { prefersReduced } from "../lib/device";
import { nav } from "../lib/intro";

// A dark curtain with a gold line that lifts when you move between Home and Collection.
export default function Transition() {
  const { pathname } = useLocation();
  const root = useRef(null);
  const previous = useRef(pathname);

  useLayoutEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    if (prefersReduced()) return;
    nav.navigated = true;
    const el = root.current;
    const line = el.querySelector(".t-line");
    gsap.set(el, { display: "flex", yPercent: 0 });
    const tl = gsap.timeline({
      onComplete: () => gsap.set(el, { display: "none" }),
    });
    tl.fromTo(
      line,
      { scaleX: 0 },
      { scaleX: 1, duration: 0.36, ease: "power2.inOut" },
      0,
    ).to(el, { yPercent: -100, duration: 0.68, ease: "expo.inOut" }, 0.25);
    return () => tl.kill();
  }, [pathname]);

  return (
    <div
      ref={root}
      className="pointer-events-none fixed inset-0 z-[95] hidden items-center justify-center bg-coal"
      aria-hidden="true"
    >
      <div className="t-line h-px w-44 origin-left bg-gradient-to-r from-transparent via-gold to-transparent" />
    </div>
  );
}
