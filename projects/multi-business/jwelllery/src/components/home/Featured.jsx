import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Reveal from "../Reveal";
import SplitReveal from "../SplitReveal";
import Placeholder from "../Placeholder";
import Lightbox from "../Lightbox";
import { getCatalog, categoryName } from "../../lib/catalog";

const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const two = (n) => String(n).padStart(2, "0");

function Details({ product }) {
  const rows = [
    ["Metal", cap(product.metal)],
    ["Purity", product.purity],
    ["Weight", product.weight],
  ].filter(([, v]) => v);
  if (!rows.length) return null;
  return (
    <dl className="flex gap-9">
      {rows.map(([k, v]) => (
        <div key={k}>
          <dt className="text-[0.6rem] uppercase tracking-[0.24em] text-gold/80">
            {k}
          </dt>
          <dd className="mt-1 font-serif text-xl text-cream">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

function Row({ product, index, categories, onOpen }) {
  const btn = useRef(null);
  const flip = index % 2 === 1;
  const open = () => onOpen(product, btn.current.getBoundingClientRect());
  const cover = product.images?.[0];

  return (
    <article className="grid items-center gap-10 md:grid-cols-12 md:gap-8">
      {/* picture */}
      <div
        className={`relative md:col-span-6 ${flip ? "md:col-start-7" : "md:col-start-1"}`}
      >
        <button
          ref={btn}
          type="button"
          onClick={open}
          aria-label={`View ${product.name}`}
          className="group relative block aspect-[4/5] w-full overflow-hidden bg-smoke"
        >
          <Reveal className="absolute inset-0">
            <div className="unveil h-full w-full">
              <div className="unveil-inner h-full w-full">
                {cover ? (
                  <img
                    src={cover}
                    alt={product.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-[1400ms] group-hover:scale-105"
                  />
                ) : (
                  <Placeholder
                    category={product.category}
                    metal={product.metal}
                  />
                )}
              </div>
            </div>
          </Reveal>
          <span className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-gold/20" />
        </button>
      </div>

      {/* words */}
      <div
        className={`md:col-span-5 ${flip ? "md:col-start-1 md:row-start-1" : "md:col-start-8"}`}
      >
        <Reveal
          as="span"
          className="block font-serif text-6xl leading-none text-gold/50 md:text-7xl"
        >
          {two(index + 1)}
        </Reveal>
        <Reveal as="p" delay={100} className="eyebrow mt-6">
          {categoryName(categories, product.category)}
        </Reveal>
        <SplitReveal
          as="h3"
          delay={150}
          className="mt-3 font-serif text-4xl leading-tight text-cream md:text-5xl"
        >
          {product.name}
        </SplitReveal>
        <div className="mt-7 w-16 hairline" />
        <Reveal
          as="p"
          delay={200}
          className="mt-7 max-w-md leading-[1.85] text-cream/70"
        >
          {product.story ?? product.description}
        </Reveal>
        <Reveal delay={260} className="mt-8">
          <Details product={product} />
        </Reveal>
        <Reveal delay={320} className="mt-10">
          <button type="button" onClick={open} className="btn-gold">
            {product.images?.length > 1 ? "View photos" : "View piece"}
          </button>
        </Reveal>
      </div>
    </article>
  );
}

export default function Featured() {
  const { categories, products } = useMemo(getCatalog, []);
  const items = useMemo(
    () => products.filter((p) => p.featured).slice(0, 4),
    [products],
  );
  const [open, setOpen] = useState(null);
  if (items.length === 0) return null;

  return (
    <section
      id="signature"
      className="relative scroll-mt-16 px-6 pb-28 md:px-10 md:pb-44"
    >
      <div className="mx-auto max-w-[1200px]">
        <div className="text-center">
          <Reveal as="p" className="eyebrow">
            Signature pieces
          </Reveal>
          <SplitReveal
            as="h2"
            delay={150}
            className="mt-5 font-serif text-4xl text-cream md:text-6xl"
          >
            Chosen with <em className="gold-text">care</em>
          </SplitReveal>
          <div className="mx-auto mt-8 w-16 hairline" />
        </div>

        <div className="mt-24 space-y-32 md:mt-36 md:space-y-52">
          {items.map((p, i) => (
            <Row
              key={p.id}
              product={p}
              index={i}
              categories={categories}
              onOpen={(product, rect) =>
                setOpen({
                  product,
                  origin: { rect, src: product.images?.[0] ?? null },
                })
              }
            />
          ))}
        </div>

        <Reveal className="mt-28 text-center md:mt-44">
          <Link to="/collection" className="btn-gold">
            View the full collection
          </Link>
        </Reveal>
      </div>

      {open && (
        <Lightbox
          product={open.product}
          origin={open.origin}
          categoryLabel={categoryName(categories, open.product.category)}
          onClose={() => setOpen(null)}
        />
      )}
    </section>
  );
}
