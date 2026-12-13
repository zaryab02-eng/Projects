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
    <section className="relative border-t border-gold/15 chapter">
      <div className="shell grid gap-12 px-5 sm:px-6 md:grid-cols-12 md:gap-8 md:px-10">
        <div className="md:col-span-5">
          <Reveal as="p" className="eyebrow">
            The full collection
          </Reveal>
          <SplitReveal
            as="h2"
            delay={80}
            className="title-md mt-5 font-serif text-cream"
          >
            Explore every <em className="gold-text">design</em>
          </SplitReveal>
          <Reveal as="p" delay={160} className="body-text mt-6 max-w-sm">
            Search by name, choose a category, and see the metal, purity and
            weight of each piece.
          </Reveal>
          <Reveal delay={220} className="mt-8 md:mt-9">
            <Link to="/collection" className="btn-gold">
              Explore the collection
            </Link>
          </Reveal>
        </div>

        <Reveal as="ul" delay={140} className="md:col-span-6 md:col-start-7">
          {rows.map((c) => (
            <li key={c.id} className="border-t border-gold/20 last:border-b">
              <Link
                to={`/collection?c=${c.id}`}
                className="category-link group flex items-baseline justify-between gap-4 py-5 md:py-7"
              >
                <span className="font-serif text-[clamp(1.6rem,1.1rem+2vw,2.5rem)] leading-tight text-cream transition-all duration-500 group-hover:translate-x-2 group-hover:text-gold-light">
                  {c.name}
                </span>
                <span className="shrink-0 label text-cream/75 transition-colors group-hover:text-gold">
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
