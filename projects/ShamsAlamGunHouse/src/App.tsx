import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppFloatButton } from "@/components/layout/WhatsAppFloatButton";
import Home from "@/pages/Home";
import { RestorationsPage } from "@/pages/RestorationsPage";
import { siteConfig } from "@/data/siteConfig";

const GalleryPage = lazy(() =>
  import("@/pages/GalleryPage").then((m) => ({ default: m.GalleryPage })),
);
const AccessoriesPage = lazy(() =>
  import("@/pages/AccessoriesPage").then((m) => ({
    default: m.AccessoriesPage,
  })),
);

const homeTitle = document.title;
const description = document.querySelector<HTMLMetaElement>(
  'meta[name="description"]',
)!;
const homeDescription = description.content;

function PageMetadata() {
  const { pathname, search } = useLocation();
  const restorations =
    pathname === "/gallery" &&
    new URLSearchParams(search).get("tab") === "restorations";
  useEffect(() => {
    const page =
      pathname === "/gallery"
        ? restorations
          ? "Restorations"
          : "Photo Gallery"
        : pathname === "/accessories"
          ? "Accessories"
          : "";
    document.title = page ? `${page} | ${siteConfig.shopName}` : homeTitle;
    description.content = page
      ? `${page} at ${siteConfig.shopName}, ${siteConfig.contact.address.city}. ${siteConfig.tagline}.`
      : homeDescription;
    const canonical = document.querySelector<HTMLLinkElement>(
      'link[rel="canonical"]',
    )!;
    canonical.href = new URL(
      restorations ? "/gallery?tab=restorations" : pathname,
      canonical.href,
    ).href;
  }, [pathname, restorations]);
  return null;
}

/** Starts every new page at the top. Changing ?product= or ?tab= does not trigger it. */
function ScrollToTop() {
  const { pathname, hash, key } = useLocation();
  useEffect(() => {
    if (!hash) window.scrollTo({ top: 0 });
  }, [pathname, hash]);
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash, key]);
  return null;
}

/**
 * App shell: router + persistent layout (Navbar, WhatsApp button, Footer)
 * wrapping whichever route is active.
 */
const App = () => {
  return (
    <BrowserRouter>
      <PageMetadata />
      <ScrollToTop />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:z-[90] focus:bg-iron focus:p-4"
      >
        Skip to content
      </a>
      <Navbar />
      <WhatsAppFloatButton />
      <main id="main" tabIndex={-1}>
        <Suspense
          fallback={
            <p role="status" className="container-px min-h-screen pt-36">
              Loading…
            </p>
          }
        >
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/restorations" element={<RestorationsPage />} />
            <Route path="/accessories" element={<AccessoriesPage />} />
            <Route path="/gallery" element={<GalleryPage />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </BrowserRouter>
  );
};

export default App;
