import { Link, useLocation, useNavigate } from "react-router-dom";
import { useScrolled } from "@/hooks/useScrolled";
import { siteConfig } from "@/data/siteConfig";
import { LinkButton } from "@/components/ui/Button";

const navLinks = [
  { label: "Home", to: "/#home" },
  { label: "Legacy", to: "/#legacy" },
  { label: "Services", to: "/#services" },
  { label: "Gallery", to: "/gallery" },
  { label: "Accessories", to: "/accessories" },
  { label: "Contact", to: "/#contact" },
];

// Links shown in the row under the logo on phones/tablets.
// Legacy and Services are left out on purpose.
const quickLinks = navLinks.filter(
  (l) => l.label !== "Legacy" && l.label !== "Services",
);

/**
 * Sticky navigation bar. Transparent over the hero image, and switches
 * to a blurred glass panel once the user scrolls past the hero.
 *
 * Desktop (lg+): full link list in the top bar.
 * Phone/tablet: logo on top, and a second row below it with the main
 * links always visible (no hamburger menu).
 *
 * Hash links (e.g. "/#contact") are handled manually in handleNavClick,
 * because React Router's <Link> does not auto-scroll to on-page anchors.
 * Opening a different page starts at its top (ScrollToTop in App.tsx).
 */
export function Navbar() {
  const scrolled = useScrolled(60);
  const location = useLocation();
  const navigate = useNavigate();

  const scrollToId = (id: string) => {
    window.setTimeout(() => {
      const el = document.getElementById(id);
      el?.scrollIntoView({ behavior: "smooth" });
      window.history.replaceState(null, "", `/#${id}`);
    }, 120);
  };

  const handleNavClick = (e: React.MouseEvent, to: string) => {
    if (!to.includes("#")) {
      // Plain route. Already on that page: go back to its top.
      if (location.pathname === to) {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      return; // otherwise let Link handle it
    }

    e.preventDefault();
    const [path, hash] = to.split("#");
    const targetPath = path || "/";

    if (location.pathname === targetPath) {
      scrollToId(hash);
    } else {
      navigate(targetPath);
      scrollToId(hash);
    }
  };

  const isActive = (to: string) =>
    to.includes("#")
      ? to === "/#home" && location.pathname === "/"
      : location.pathname === to;

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
        scrolled
          ? "glass-panel shadow-soft"
          : "bg-transparent border-b border-transparent"
      }`}
    >
      <nav className="container-px flex items-center justify-between h-14 lg:h-20">
        <Link
          to="/#home"
          onClick={(e) => handleNavClick(e, "/#home")}
          className="font-display text-xl sm:text-2xl tracking-wide text-ivory"
        >
          {siteConfig.shopName}
        </Link>

        <ul className="hidden lg:flex items-center gap-8">
          {navLinks.map((link) => (
            <li key={link.to}>
              <Link
                to={link.to}
                className="font-mono text-xs uppercase tracking-widest2 text-ash transition-colors hover:text-brass-light"
                onClick={(e) => handleNavClick(e, link.to)}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <LinkButton
          href="/#contact"
          variant="ghost"
          className="hidden lg:inline-flex !py-2.5 !px-6"
          onClick={(e: React.MouseEvent) => handleNavClick(e, "/#contact")}
        >
          Book a Service
        </LinkButton>
      </nav>

      {/* Phone / tablet: always-visible link row under the logo */}
      <div className="lg:hidden border-t border-white/10 bg-iron/90 backdrop-blur-md">
        <ul className="flex items-center justify-between px-2 sm:px-6 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {quickLinks.map((link) => (
            <li key={link.to} className="shrink-0">
              <Link
                to={link.to}
                onClick={(e) => handleNavClick(e, link.to)}
                className={`block whitespace-nowrap px-3 sm:px-5 py-3.5 text-[13px] sm:text-sm font-medium tracking-wide border-b-2 transition-colors ${
                  isActive(link.to)
                    ? "text-brass-light border-brass"
                    : "text-ivory/75 border-transparent hover:text-brass-light"
                }`}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
