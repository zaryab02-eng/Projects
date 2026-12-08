import Silk from "./Silk";
import { site, mapLink } from "../config/site";

export default function Footer() {
  return (
    <footer
      id="visit"
      className="relative overflow-hidden border-t border-gold/20"
    >
      <Silk
        lines={5}
        animate={false}
        className="absolute inset-x-0 top-0 h-full w-full opacity-25"
      />
      <div className="relative mx-auto grid max-w-[1400px] gap-10 px-5 py-16 text-center sm:px-6 md:grid-cols-[1.3fr_1fr] md:gap-12 md:px-10 md:py-24 md:text-left">
        <div>
          <p className="eyebrow">Visit the showroom</p>
          <h2 className="mt-4 font-serif text-[clamp(1.75rem,1.2rem+2.2vw,2.6rem)] leading-tight text-cream">
            <span className="gold-text">{site.nameLine1}</span>
            <br />
            <span className="italic text-cream/90">{site.nameLine2}</span>
          </h2>
        </div>

        <div className="space-y-6 text-[0.98rem] leading-relaxed text-cream/80 md:space-y-7">
          <address className="not-italic">
            {site.addressLines.map((l) => (
              <span key={l} className="block">
                {l}
              </span>
            ))}
            <a
              href={mapLink}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-block py-1 text-gold-light underline-offset-4 hover:underline"
            >
              Open in Maps
            </a>
          </address>
          <a
            href={`tel:${site.phoneTel}`}
            className="block font-serif text-[1.6rem] text-gold-light md:text-2xl"
          >
            {site.phoneDisplay}
          </a>
        </div>
      </div>
      <div className="relative border-t border-gold/10 px-4 py-5 text-center text-[0.65rem] uppercase tracking-[0.2em] text-cream/45">
        © {new Date().getFullYear()} {site.fullName}
      </div>
    </footer>
  );
}
