import { Link, useLocation } from "react-router-dom";
import { siteConfig } from "@/data/siteConfig";
import { useScrolled } from "@/hooks/useScrolled";

const links = [
  ["Home", "/#home"],
  ["Legacy", "/#legacy"],
  ["Services", "/#services"],
  ["Gallery", "/gallery"],
  ["Accessories", "/accessories"],
  ["Contact", "/#contact"],
];

export function Navbar() {
  const scrolled = useScrolled(60);
  const { pathname, hash } = useLocation();
  const solid = scrolled || pathname !== "/";
  const active = pathname === "/" ? "/" + (hash || "#home") : pathname;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 h-[var(--header)] transition-colors duration-300 ${solid ? "bg-iron shadow-[0_1px_0_#ffffff18]" : "bg-iron/40"}`}
    >
      <nav
        aria-label="Main"
        className="container-px flex h-full flex-wrap items-center justify-between"
      >
        <Link
          to="/#home"
          className="flex h-14 items-center whitespace-nowrap font-display text-[clamp(1.25rem,2vw,1.875rem)] font-semibold"
        >
          {siteConfig.shopName}
        </Link>
        <ul className="flex h-12 w-full items-stretch justify-between overflow-x-auto border-t border-white/10 [scrollbar-width:none] lg:h-full lg:w-auto lg:gap-[1.5vw] lg:border-0">
          {links.map(([label, to]) => (
            <li
              key={to}
              className={
                label === "Legacy" || label === "Services"
                  ? "hidden lg:block"
                  : "shrink-0"
              }
            >
              <Link
                to={to}
                aria-current={active === to ? "location" : undefined}
                className="flex h-full items-center border-b-2 border-transparent px-1 text-sm text-ivory/85 transition-colors hover:text-brass-light focus-visible:-outline-offset-4 aria-[current]:border-brass aria-[current]:text-brass-light sm:px-4 lg:px-0 lg:text-[clamp(.875rem,1.1vw,1rem)]"
                onClick={(e) => {
                  if (
                    pathname === to &&
                    !e.metaKey &&
                    !e.ctrlKey &&
                    !e.shiftKey &&
                    !e.altKey
                  ) {
                    e.preventDefault();
                    window.scrollTo({ top: 0 });
                  }
                }}
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
        <Link to="/#contact" className="btn-ghost hidden lg:inline-flex">
          Book a Service
        </Link>
      </nav>
    </header>
  );
}
