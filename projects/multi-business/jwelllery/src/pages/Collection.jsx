import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import ProductTile from "../components/ProductTile";
import Lightbox from "../components/Lightbox";
import SplitReveal from "../components/SplitReveal";
import { getCatalog, categoryName } from "../lib/catalog";

export default function Collection() {
  const { categories, products } = useMemo(getCatalog, []);
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(null);

  const cat = params.get("c") || "all";
  const setCat = (v) => (v === "all" ? setParams({}) : setParams({ c: v }));

  // only offer categories that have at least one product
  const usable = useMemo(() => {
    const used = new Set(products.map((p) => p.category));
    return categories.filter((c) => used.has(c.id));
  }, [categories, products]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (cat !== "all" && p.category !== cat) return false;
      if (!q) return true;
      const hay = [
        p.name,
        categoryName(categories, p.category),
        p.metal,
        p.purity,
        p.description,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      // match the start of a word, so "ring" finds Ring but not Earring
      return (
        hay.split(/[^a-z0-9]+/).some((w) => w.startsWith(q)) ||
        hay.includes(` ${q}`)
      );
    });
  }, [products, categories, cat, query]);

  const filtered = cat !== "all" || query.trim() !== "";
  const clear = () => {
    setQuery("");
    setParams({});
  };

  return (
    <section className="pt-16">
      <div className="mx-auto max-w-[1300px] px-5 pb-10 pt-12 text-center md:px-10 md:pb-14 md:pt-24">
        <p className="eyebrow">The Collection</p>
        <SplitReveal
          as="h1"
          delay={80}
          className="title-xl mt-4 font-serif text-cream md:mt-5"
        >
          Every piece, <em className="gold-text">in detail</em>
        </SplitReveal>
        <div className="mx-auto mt-7 w-20 hairline md:mt-8" />
      </div>

      {/* category tabs + search */}
      <div className="sticky top-16 z-30 bg-night/90 backdrop-blur-md">
        <div className="hairline opacity-60" />
        <div className="mx-auto flex max-w-[1300px] flex-col gap-3 px-5 py-3.5 md:flex-row md:items-center md:justify-between md:gap-10 md:px-10 md:py-4">
          <div
            className="no-scrollbar -mx-5 flex gap-6 overflow-x-auto px-5 md:mx-0 md:gap-9 md:px-0"
            role="tablist"
            aria-label="Categories"
          >
            {[{ id: "all", name: "All" }, ...usable].map((c) => (
              <button
                key={c.id}
                role="tab"
                aria-selected={cat === c.id}
                onClick={() => setCat(c.id)}
                className={`shrink-0 whitespace-nowrap border-b py-1.5 text-[0.72rem] uppercase tracking-[0.2em] transition-colors ${
                  cat === c.id
                    ? "border-gold text-gold-light"
                    : "border-transparent text-cream/65 hover:text-cream"
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>

          <label className="relative md:w-72">
            <span className="sr-only">Search jewellery</span>
            <svg
              viewBox="0 0 24 24"
              className="pointer-events-none absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-gold"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, metal or purity"
              className="w-full border-0 border-b border-gold/30 bg-transparent py-2 pl-8 pr-2 text-[1rem] text-cream placeholder:text-cream/45 focus:border-gold focus:outline-none focus:ring-0 md:text-[0.92rem]"
            />
          </label>
        </div>
        <div className="hairline opacity-60" />
      </div>

      <div className="mx-auto max-w-[1300px] px-4 pb-28 pt-9 sm:px-6 md:px-10 md:pb-36 md:pt-14">
        <p className="mb-9 text-[0.7rem] uppercase tracking-[0.22em] text-cream/50 md:mb-14">
          {shown.length} {shown.length === 1 ? "piece" : "pieces"}
          {filtered && (
            <button
              onClick={clear}
              className="ml-4 text-gold underline-offset-4 hover:underline"
            >
              Clear
            </button>
          )}
        </p>

        <div
          key={cat}
          className="grid grid-cols-2 gap-x-3 gap-y-12 sm:gap-x-5 md:grid-cols-3 md:gap-x-8 md:gap-y-20"
        >
          {shown.map((p, i) => (
            <ProductTile
              key={p.id}
              index={i}
              product={p}
              categoryLabel={categoryName(categories, p.category)}
              onOpen={(origin) => setOpen({ product: p, origin })}
            />
          ))}
        </div>

        {shown.length === 0 && (
          <div className="py-20 text-center">
            <p className="font-serif text-2xl text-cream/75">
              No pieces match your search.
            </p>
            <button onClick={clear} className="btn-gold mt-8">
              Show everything
            </button>
          </div>
        )}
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
