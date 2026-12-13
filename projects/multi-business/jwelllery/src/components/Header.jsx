import useMedia from "../lib/useMedia";
import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { site } from "../config/site";
import { scrollToTopSmooth, scrollToTarget } from "../lib/lenis";

export default function Header() {
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [logoOk, setLogoOk] = useState(true);
  const short = useMedia("(max-height: 760px)");
  const solid = scrolled || pathname !== "/";
  // on top of the Home hero the big logo is already there, so the navbar brand waits
  const showBrand = solid || short;


  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => {
      window.removeEventListener("scroll", on);
    };
  }, []);

  // tapping the page you are already on glides you back to the top;
  // tapping another page opens it at the top (see ScrollToTop in App.jsx)
  const goTop = (to) => (e) => {
    if (pathname === to && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
      e.preventDefault();
      scrollToTopSmooth();
    }
  };

  const goVisit = (e) => {
    e.preventDefault();
    document.getElementById("visit")?.focus({ preventScroll: true });
    scrollToTarget("#visit", 0);
  };

  const link = ({ isActive }) =>
    `py-2 transition-colors hover:text-gold ${isActive ? "text-gold-light" : "text-cream/80"}`;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${
        solid ? "bg-night/[.96]" : "bg-transparent"
      }`}
    >
      <div className="shell flex h-16 items-center justify-between">
        <Link
          to="/"
          onClick={goTop("/")}
          className={`flex items-center gap-3 transition-opacity duration-500 ${
            showBrand ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
          aria-label={site.fullName}
          tabIndex={showBrand ? 0 : -1}
        >
          {logoOk ? (
            <img
              src="/logo.png"
              alt=""
              onError={() => setLogoOk(false)}
              className="h-auto w-14 sm:w-20"
            />
          ) : (
            <svg viewBox="0 0 64 64" className="h-7 w-7" aria-hidden="true">
              <path
                d="M32 12 46 26 32 52 18 26Z M18 26h28"
                fill="none"
                stroke="#C9A24B"
                strokeWidth="3"
                strokeLinejoin="round"
              />
            </svg>
          )}
          <span className="hidden font-serif text-[1.05rem] tracking-wide text-cream lg:inline">
            Gauri Shankar <span className="text-gold">·</span> Santosh Kumar
          </span>
        </Link>
        <nav aria-label="Main" className="primary flex items-center gap-4 sm:gap-8">
          <NavLink to="/" end className={link} onClick={goTop("/")}>
            Home
          </NavLink>
          <NavLink
            to="/collection"
            className={link}
            onClick={goTop("/collection")}
          >
            Collection
          </NavLink>
          <a
            href="#visit"
            onClick={goVisit}
            className="py-2 text-cream/80 transition-colors hover:text-gold"
          >
            Visit
          </a>
        </nav>
      </div>
      <div
        className={`hairline transition-opacity duration-500 ${solid ? "opacity-100" : "opacity-0"}`}
      />
    </header>
  );
}
