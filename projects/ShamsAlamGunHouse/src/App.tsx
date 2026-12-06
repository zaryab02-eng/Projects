import { useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppFloatButton } from "@/components/layout/WhatsAppFloatButton";
import Home from "@/pages/Home";
import { RestorationsPage } from "@/pages/RestorationsPage";
import { AccessoriesPage } from "@/pages/AccessoriesPage";
import { GalleryPage } from "@/pages/GalleryPage";

/** Starts every new page at the top. Changing ?product= or ?tab= does not trigger it. */
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);
  return null;
}

/**
 * App shell: router + persistent layout (Navbar, WhatsApp button, Footer)
 * wrapping whichever route is active.
 */
const App = () => {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Navbar />
      <WhatsAppFloatButton />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/restorations" element={<RestorationsPage />} />
          <Route path="/accessories" element={<AccessoriesPage />} />
          <Route path="/gallery" element={<GalleryPage />} />
        </Routes>
      </main>
      <Footer />
    </BrowserRouter>
  );
};

export default App;
