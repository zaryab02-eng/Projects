import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { site } from "../config/site";

export default function Header() {
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [logoOk, setLogoOk] = useState(true);
  const solid = scrolled || pathname !== "/";
  // on top of the Home hero the big logo is already there, so the navbar brand waits
  const showBrand = solid;

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  const link = ({ isActive }) =>
    `transition-colors hover:text-gold ${isActive ? "text-gold-light" : "text-cream/80"}`;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${
        solid ? "bg-night/85 backdrop-blur-md" : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between px-5 md:px-10">
        <Link
          to="/"
          className={`flex items-center gap-3 transition-opacity duration-700 ${
            showBrand ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
          aria-label={site.fullName}
        >
          {logoOk ? (
            <img
              src="/logo.png"
              alt=""
              onError={() => setLogoOk(false)}
              className="h-10 w-auto md:h-11"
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
          <span className="hidden font-serif text-[1.05rem] tracking-wide text-cream md:inline">
            Gauri Shankar <span className="text-gold">·</span> Santosh Kumar
          </span>
        </Link>
        <nav className="flex items-center gap-5 text-[0.68rem] uppercase tracking-[0.22em] md:gap-9 md:text-[0.7rem]">
          <NavLink to="/" end className={link}>
            Home
          </NavLink>
          <NavLink to="/collection" className={link}>
            Collection
          </NavLink>
          <a
            href="#visit"
            className="text-cream/80 transition-colors hover:text-gold"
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
