import { useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";
import Preloader from "./Preloader";
import WhatsAppFloat from "./WhatsAppFloat";
import { gsap, ScrollTrigger, prefersReducedMotion } from "../lib/gsap";
import { useIsoLayoutEffect } from "../lib/useIsoLayoutEffect";

export default function Layout() {
  const { pathname, key, state } = useLocation();
  const main = useRef(null);
  const featuredReturn = useRef(null);
  const page = pathname.split("/")[1];
  const isGallery = page === "gallery";

  // Keep the return position on the product entry. Two navigations in a
  // row can cancel each other while the static route data is loading.
  useIsoLayoutEffect(() => {
    if (state?.featured) featuredReturn.current = state.featured;
  }, [state]);

  // Keep the catalogue position for all filter and dialog URL changes.
  const homeKey = pathname === "/" ? key : null;
  useIsoLayoutEffect(() => {
    const saved = featuredReturn.current;
    const top = saved?.key === homeKey ? saved.y : 0;
    window.scrollTo({ top, behavior: "instant" });
    const t = setTimeout(() => ScrollTrigger.refresh(), 150);
    return () => clearTimeout(t);
  }, [page, homeKey]);

  // Soft fade-in on page change (opacity only, so fixed elements keep working)
  useIsoLayoutEffect(() => {
    if (prefersReducedMotion() || !main.current) return;
    const enter = gsap.fromTo(
      main.current,
      { opacity: 0 },
      { opacity: 1, duration: 0.32, ease: "power2.out", clearProps: "opacity" },
    );
    return () => enter.revert();
  }, [page]);

  return (
    <>
      <Preloader />
      <Navbar />
      <main ref={main} className="min-h-screen">
        <Outlet context={featuredReturn} />
      </main>
      {!isGallery && <Footer />}
      <WhatsAppFloat />
    </>
  );
}
