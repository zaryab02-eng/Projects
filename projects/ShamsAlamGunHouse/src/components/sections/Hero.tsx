import { motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowDown } from "lucide-react";
import { siteConfig } from "@/data/siteConfig";

export function Hero() {
  const reduced = useReducedMotion();
  return (
    <section id="home" className="archive-cover">
      <picture>
        <source
          media="(min-width: 768px)"
          srcSet="/hero/grandfather-desktop.webp"
        />
        <img
          src="/hero/grandfather-mobile.webp"
          alt="Family portrait of the grandfather at work"
        />
      </picture>
      <motion.div
        className="cover-copy"
        initial={reduced ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: "easeOut" }}
      >
        <p className="eyebrow">
          Est. {siteConfig.establishedYear} — Four Generations of Craft
        </p>
        <h1 className="font-display my-5 font-medium">{siteConfig.shopName}</h1>
        <p className="text-base tracking-wide text-ivory sm:text-xl">
          {siteConfig.tagline}
        </p>
        <p className="mt-3 max-w-[44ch] text-base leading-relaxed text-ivory/80 sm:text-lg">
          {siteConfig.heroSubline}
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <a href="#contact" className="btn-primary">
            Book a Service
          </a>
          <Link to="/gallery?tab=restorations" className="btn-ghost">
            Explore Our Work
          </Link>
        </div>
      </motion.div>
      <a
        href="#legacy"
        className="absolute bottom-5 left-[var(--gutter)] flex size-11 items-center text-brass-light hover:text-ivory"
        aria-label="Scroll to next section"
      >
        <ArrowDown size={22} />
      </a>
    </section>
  );
}
