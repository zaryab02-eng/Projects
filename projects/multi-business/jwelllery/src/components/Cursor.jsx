import useMedia from "../lib/useMedia";
import { useEffect, useRef } from "react";
import { gsap } from "../lib/gsap";
import { finePointer } from "../lib/device";

// Small gold dot + soft ring that follow the mouse (computers only). Quick and responsive.
export default function Cursor() {
  const calm = useMedia("(prefers-reduced-motion: reduce)");
  const dot = useRef(null);
  const ring = useRef(null);

  useEffect(() => {
    if (!finePointer() || calm) return;
    const html = document.documentElement;
    html.classList.add("has-cursor");
    gsap.set([dot.current, ring.current], {
      xPercent: -50,
      yPercent: -50,
      opacity: 0,
    });
    const dx = gsap.quickTo(dot.current, "x", {
      duration: 0.04,
      ease: "power3",
    });
    const dy = gsap.quickTo(dot.current, "y", {
      duration: 0.04,
      ease: "power3",
    });
    const rx = gsap.quickTo(ring.current, "x", {
      duration: 0.18,
      ease: "power3",
    });
    const ry = gsap.quickTo(ring.current, "y", {
      duration: 0.18,
      ease: "power3",
    });
    let shown = false;

    const move = (e) => {
      if (!shown) {
        shown = true;
        gsap.set([dot.current, ring.current], { x: e.clientX, y: e.clientY });
        gsap.to([dot.current, ring.current], { opacity: 1, duration: 0.25 });
      }
      dx(e.clientX);
      dy(e.clientY);
      rx(e.clientX);
      ry(e.clientY);
      const t = e.target;
      const text = t.closest?.("input, textarea, select");
      const hot =
        !text &&
        t.closest?.("a, button, [role='button'], summary, [data-cursor]");
      ring.current.classList.toggle("cursor-hot", !!hot);
      ring.current.classList.toggle("cursor-off", !!text);
      dot.current.classList.toggle("cursor-off", !!text);
    };
    const leave = () =>
      gsap.to([dot.current, ring.current], { opacity: 0, duration: 0.2 });
    const enter = () =>
      shown &&
      gsap.to([dot.current, ring.current], { opacity: 1, duration: 0.2 });

    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("mouseleave", leave);
    document.addEventListener("mouseenter", enter);
    return () => {
      [dx, dy, rx, ry].forEach(moveTo => moveTo.tween.kill());
      html.classList.remove("has-cursor");
      window.removeEventListener("pointermove", move);
      document.removeEventListener("mouseleave", leave);
      document.removeEventListener("mouseenter", enter);
    };
  }, [calm]);

  return (
    <>
      <div
        ref={ring}
        className="gold-ring pointer-events-none fixed left-0 top-0 z-[120] hidden [@media(pointer:fine)]:block"
        aria-hidden="true"
      />
      <div
        ref={dot}
        className="gold-dot pointer-events-none fixed left-0 top-0 z-[121] hidden [@media(pointer:fine)]:block"
        aria-hidden="true"
      />
    </>
  );
}
