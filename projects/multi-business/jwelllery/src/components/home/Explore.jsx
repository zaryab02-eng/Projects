import { useMemo } from "react";
import { Link } from "react-router-dom";
import Reveal from "../Reveal";
import SplitReveal from "../SplitReveal";
import { getCatalog } from "../../lib/catalog";

export default function Explore() {
  const { categories, products } = useMemo(getCatalog, []);
  const rows = categories
    .map((c) => ({
      ...c,
      count: products.filter((p) => p.category === c.id).length,
    }))
    .filter((c) => c.count > 0);

  return (
    <section className="relative border-t border-gold/15 py-28 md:py-44">
      <div className="mx-auto grid max-w-[1200px] gap-14 px-6 md:grid-cols-12 md:px-10">
        <div className="md:col-span-5">
          <Reveal as="p" className="eyebrow">
            The full collection
          </Reveal>
          <SplitReveal
            as="h2"
            delay={120}
            className="mt-5 font-serif text-4xl leading-[1.1] text-cream md:text-5xl"
          >
            Explore every <em className="gold-text">design</em>
          </SplitReveal>
          <Reveal
            as="p"
            delay={220}
            className="mt-6 max-w-sm leading-relaxed text-cream/65"
          >
            Search by name, choose a category, and see the metal, purity and
            weight of each piece.
          </Reveal>
          <Reveal delay={320} className="mt-9">
            <Link to="/collection" className="btn-gold">
              Explore the collection
            </Link>
          </Reveal>
        </div>

        <Reveal as="ul" delay={200} className="md:col-span-6 md:col-start-7">
          {rows.map((c) => (
            <li key={c.id} className="border-t border-gold/20 last:border-b">
              <Link
                to={`/collection?c=${c.id}`}
                className="group flex items-baseline justify-between py-5 md:py-7"
              >
                <span className="font-serif text-3xl text-cream transition-all duration-500 group-hover:translate-x-2 group-hover:text-gold-light md:text-4xl">
                  {c.name}
                </span>
                <span className="text-[0.65rem] uppercase tracking-[0.24em] text-cream/45 transition-colors group-hover:text-gold">
                  {c.count} {c.count === 1 ? "piece" : "pieces"} →
                </span>
              </Link>
            </li>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
