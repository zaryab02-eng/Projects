import Silk from "./Silk";
import { site, mapLink } from "../config/site";

export default function Footer() {
  return (
    <footer id="visit" className="relative scroll-mt-16 overflow-hidden border-t border-gold/20">
      <Silk lines={5} animate={false} className="absolute inset-x-0 top-0 h-full w-full opacity-30" />
      <div className="relative mx-auto grid max-w-[1400px] gap-12 px-6 py-20 text-center md:grid-cols-[1.3fr_1fr] md:px-10 md:text-left">
        <div>
          <p className="eyebrow">Visit the showroom</p>
          <h2 className="mt-4 font-serif text-3xl leading-tight text-cream md:text-4xl">
            <span className="gold-text">{site.nameLine1}</span>
            <br />
            <span className="italic text-cream/90">{site.nameLine2}</span>
          </h2>
        </div>

        <div className="space-y-7 text-sm leading-relaxed text-cream/75">
          <address className="not-italic">
            {site.addressLines.map((l) => (
              <span key={l} className="block">
                {l}
              </span>
            ))}
            <a href={mapLink} target="_blank" rel="noreferrer" className="mt-3 inline-block text-gold-light underline-offset-4 hover:underline">
              Open in Maps
            </a>
          </address>
          <a href={`tel:${site.phoneTel}`} className="block font-serif text-2xl text-gold-light">
            {site.phoneDisplay}
          </a>
        </div>
      </div>
      <div className="relative border-t border-gold/10 py-5 text-center text-[0.65rem] uppercase tracking-[0.2em] text-cream/40">
        © {new Date().getFullYear()} {site.fullName}
      </div>
    </footer>
  );
}
