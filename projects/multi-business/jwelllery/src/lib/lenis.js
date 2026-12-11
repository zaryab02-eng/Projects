import Lenis from "lenis";
import { gsap, ScrollTrigger } from "./gsap";
import { prefersReduced } from "./device";

let lenis = null;
let tick = null;
let locks = 0;

export function startSmooth() {
  if (lenis || prefersReduced()) return;
  lenis = new Lenis({
    duration: 0.95,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
  });
  lenis.on("scroll", ScrollTrigger.update);
  tick = (time) => lenis.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  if (locks > 0) lenis.stop();
}

export function stopSmooth() {
  if (!lenis) return;
  gsap.ticker.remove(tick);
  lenis.destroy();
  lenis = null;
}

// jump to the top at once (used when the page changes)
export function scrollToTop() {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
  else window.scrollTo(0, 0);
}

// glide to the top (used by the navbar buttons)
export function scrollToTopSmooth() {
  if (lenis) lenis.scrollTo(0, { duration: 1.1, force: true });
  else window.scrollTo({ top: 0, behavior: "smooth" });
}

// glide to a given scroll position in pixels (used by the dots in Signature pieces)
export function scrollToY(y, duration = 1.2) {
  if (lenis) lenis.scrollTo(y, { duration, force: true });
  else window.scrollTo({ top: y, behavior: "smooth" });
}

export function scrollToTarget(target, offset = -64) {
  if (lenis) lenis.scrollTo(target, { offset, duration: 1.2 });
  else document.querySelector(target)?.scrollIntoView({ behavior: "smooth" });
}

// Used by the loading screen and the photo viewer: freeze the page behind them.
export function lockScroll() {
  locks++;
  lenis?.stop();
  document.body.style.overflow = "hidden";
}
export function unlockScroll() {
  locks = Math.max(0, locks - 1);
  if (locks === 0) {
    lenis?.start();
    document.body.style.overflow = "";
  }
}
