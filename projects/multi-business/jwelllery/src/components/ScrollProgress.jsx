import { useEffect, useRef } from "react";

// a hair-thin gold line at the very top that fills as you scroll down the page
export default function ScrollProgress() {
  const bar = useRef(null);
  useEffect(() => {
    const el = bar.current;
    const update = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      el.style.transform = `scaleX(${h > 0 ? Math.min(1, window.scrollY / h) : 0})`;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[45] h-[2px]" aria-hidden="true">
      <div ref={bar} className="h-full origin-left bg-gradient-to-r from-gold-deep via-gold to-gold-light" style={{ transform: "scaleX(0)" }} />
    </div>
  );
}
