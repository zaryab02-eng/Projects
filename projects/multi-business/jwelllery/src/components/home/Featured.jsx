import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Reveal from "../Reveal";
import SplitReveal from "../SplitReveal";
import Placeholder from "../Placeholder";
import Lightbox from "../Lightbox";
import { getCatalog, categoryName } from "../../lib/catalog";
import { preloadImages } from "../../lib/preload";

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
    <dl className="flex flex-wrap gap-x-8 gap-y-4 md:gap-x-9">
      {rows.map(([k, v]) => (
        <div key={k}>
          <dt className="text-[0.64rem] uppercase tracking-[0.22em] text-gold/85">
            {k}
          </dt>
          <dd className="mt-1 font-serif text-[1.25rem] text-cream md:text-[1.35rem]">
            {v}
          </dd>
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
    <article className="grid items-center gap-8 md:grid-cols-12 md:gap-8">
      {/* picture */}
      <div
        className={`relative mx-auto w-full max-w-[26rem] md:col-span-6 md:max-w-none ${flip ? "md:col-start-7" : "md:col-start-1"}`}
      >
        <button
          ref={btn}
          type="button"
          onClick={open}
          onPointerEnter={() => preloadImages(product.images)}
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
                    loading={index === 0 ? "eager" : "lazy"}
                    decoding="async"
                    className="h-full w-full object-cover transition duration-[900ms] group-hover:scale-105"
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
          className="block font-serif text-[3.5rem] leading-none text-gold/50 md:text-[4.5rem]"
        >
          {two(index + 1)}
        </Reveal>
        <Reveal as="p" delay={60} className="eyebrow mt-5 md:mt-6">
          {categoryName(categories, product.category)}
        </Reveal>
        <SplitReveal
          as="h3"
          delay={100}
          className="title-md mt-3 font-serif text-cream"
        >
          {product.name}
        </SplitReveal>
        <div className="mt-6 w-16 hairline md:mt-7" />
        <Reveal as="p" delay={140} className="body-text mt-6 max-w-md md:mt-7">
          {product.story ?? product.description}
        </Reveal>
        <Reveal delay={180} className="mt-7 md:mt-8">
          <Details product={product} />
        </Reveal>
        <Reveal delay={220} className="mt-8 md:mt-10">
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
      className="relative scroll-mt-16 px-5 pb-24 sm:px-6 md:px-10 md:pb-40"
    >
      <div className="mx-auto max-w-[1200px]">
        <div className="text-center">
          <Reveal as="p" className="eyebrow">
            Signature pieces
          </Reveal>
          <SplitReveal
            as="h2"
            delay={100}
            className="title-lg mt-5 font-serif text-cream"
          >
            Chosen with <em className="gold-text">care</em>
          </SplitReveal>
          <div className="mx-auto mt-7 w-16 hairline md:mt-8" />
        </div>

        <div className="mt-16 space-y-24 md:mt-28 md:space-y-40">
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

        <Reveal className="mt-24 text-center md:mt-40">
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
