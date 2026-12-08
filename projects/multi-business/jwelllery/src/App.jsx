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
import { startSmooth, stopSmooth, scrollToTop, scrollToTarget } from "./lib/lenis";

function ScrollToTop() {
  const { pathname } = useLocation();
  useLayoutEffect(() => {
    scrollToTop();
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [pathname]);
  return null;
}

// buttery scrolling for the whole site, and smooth jumps for links like #story
function Smooth() {
  useEffect(() => {
    startSmooth();
    const onClick = (e) => {
      const a = e.target.closest?.('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute("href");
      if (id.length > 1 && document.querySelector(id)) {
        e.preventDefault();
        scrollToTarget(id);
      }
    };
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      stopSmooth();
    };
  }, []);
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
      <Header />
      <main>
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
