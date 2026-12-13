import useMedia from "./lib/useMedia";
import { useEffect, useLayoutEffect } from "react";
import { Routes, Route, Outlet, useLocation } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Loader from "./components/Loader";
import Cursor from "./components/Cursor";
import Transition from "./components/Transition";
import FloatersMount from "./components/FloatersMount";
import ScrollProgress from "./components/ScrollProgress";
import Home from "./pages/Home";
import Collection from "./pages/Collection";
import { ScrollTrigger } from "./lib/gsap";
import {
  startSmooth,
  stopSmooth,
  scrollToTop,
  scrollToTarget,
} from "./lib/lenis";

// every page change starts at the top, and a refresh never reopens halfway down
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
  }, []);
  useLayoutEffect(() => {
    scrollToTop();
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [pathname]);
  return null;
}

// buttery scrolling for the whole site, and smooth jumps for links like #story
function Smooth() {
  const calm = useMedia("(prefers-reduced-motion: reduce)");
  useEffect(() => {
    startSmooth();
    const onClick = (e) => {
      if (e.defaultPrevented) return;
      const a = e.target.closest?.('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute("href");
      if (id.length > 1 && document.querySelector(id)) {
        e.preventDefault();
        document.querySelector(id).focus({ preventScroll: true });
        scrollToTarget(id, id === "#visit" ? 0 : -64);
      }
    };
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      stopSmooth();
    };
  }, [calm]);
  return null;
}

function Layout() {
  return (
    <>
      <Smooth />
      <ScrollToTop />
      <Loader />
      <Transition />
      <Cursor />
      <div className="grain" aria-hidden="true" />
      <ScrollProgress />
      <FloatersMount />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[130] focus:bg-night">Skip to content</a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/collection" element={<Collection />} />
        <Route path="*" element={<Home />} />
      </Route>
    </Routes>
  );
}
