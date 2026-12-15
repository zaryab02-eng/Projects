import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { Search, X } from "lucide-react";
import PageHeader from "../components/PageHeader";
import ProductShowcase from "../components/ProductShowcase";
import WhatsAppIcon from "../components/WhatsAppIcon";
import Seo from "../components/Seo";
import { useContent } from "../lib/content";
import { generalEnquiryLink, whatsappLink } from "../lib/whatsapp";
import { useIsoLayoutEffect } from "../lib/useIsoLayoutEffect";
import { site } from "../config/site";

function productSeo(p, cat) {
  const base =
    p.description ||
    [p.composition, p.pack, p.form].filter(Boolean).join(", ") ||
    "Skin care and dermatology product.";
  const text = `${p.name}${cat ? ` (${cat.name})` : ""} from ${site.legalName}, Dombivli, Thane. ${base}`;
  const description =
    text.length > 160 ? `${text.slice(0, 157).trimEnd()}...` : text;
  return {
    title: `${p.name} | ${site.legalName}`,
    description,
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "Product",
      name: p.name,
      description,
      image: p.images?.length
        ? p.images.map((src) => new URL(src, site.url).href)
        : undefined,
      category: cat?.name,
      url: `${site.url}/products/${p.slug}`,
      brand: { "@type": "Brand", name: "Natusz" },
    },
  };
}

export default function Products() {
  const { products, categories, getCategory, loaded } = useContent();
  const { slug } = useParams();
  const [params, setParams] = useSearchParams();
  // The static HTML always contains the unfiltered list.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const category = (ready && params.get("category")) || "all";
  const query = (ready && params.get("q")) || "";
  const [sort, setSort] = useState("default");

  const current = slug ? products.find((p) => p.slug === slug) : null;

  const toolbar = useRef(null);
  const resultsSection = useRef(null);
  const activeFilter = useRef(null);

  // A smaller result set can leave the window down in the footer.
  // Only move the page if the results start behind the sticky controls.
  useIsoLayoutEffect(() => {
    const top = resultsSection.current.getBoundingClientRect().top;
    const styles = getComputedStyle(toolbar.current);
    if (styles.position !== "sticky") return;
    const bottom = parseFloat(styles.top) + toolbar.current.offsetHeight;
    if (top < bottom - 1) {
      window.scrollBy({ top: top - bottom, behavior: "instant" });
    }
  }, [category, query, sort]);

  // A category opened from Home can be off the right edge of the filter row.
  useIsoLayoutEffect(() => {
    const button = activeFilter.current;
    if (!button) return;
    const row = button.parentElement;
    const bounds = row.getBoundingClientRect();
    const rect = button.getBoundingClientRect();
    if (rect.left < bounds.left || rect.right > bounds.right) {
      row.scrollLeft +=
        rect.left - bounds.left - (row.clientWidth - rect.width) / 2;
    }
  }, [category, categories]);

  const setCategory = (id) => {
    const next = new URLSearchParams(params);
    if (id === "all") next.delete("category");
    else next.set("category", id);
    setParams(next, { replace: true });
  };

  const changeQuery = (v) => {
    const next = new URLSearchParams(params);
    if (v) next.set("q", v);
    else next.delete("q");
    setParams(next, { replace: true });
  };

  const clearFilters = () => {
    setParams(new URLSearchParams(), { replace: true });
  };

  const counts = useMemo(() => {
    const m = { all: products.length };
    categories.forEach(
      (c) => (m[c.id] = products.filter((p) => p.category === c.id).length),
    );
    return m;
  }, [products, categories]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = products.filter((p) => {
      if (category !== "all" && p.category !== category) return false;
      if (!q) return true;
      const hay = [
        p.name,
        p.form,
        p.composition,
        p.description,
        getCategory(p.category)?.name,
        ...(p.details || []).map((d) => d.value),
      ]
        .join(" ")
        .toLowerCase();
      return q.split(/\s+/).every((word) => hay.includes(word));
    });
    if (sort === "az")
      list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [products, query, category, sort, getCategory]);

  const activeCat = category !== "all" ? getCategory(category) : null;

  const seo = current ? (
    <Seo
      {...productSeo(current, getCategory(current.category))}
      path={`/products/${current.slug}`}
      image={current.image}
      type="product"
    />
  ) : (
    <Seo
      title={`Skin Care & Dermatology Products | ${site.legalName}`}
      description="Browse skin care and dermatology products from Neu Natusz Healthcare Private Limited, Dombivli, Thane. Search by name or ingredient and enquire on WhatsApp."
      path="/products"
    />
  );

  return (
    <>
      {seo}
      <PageHeader
        title="Our products"
        intro="Browse the range by category or search by name or ingredient. Tap WhatsApp on any product to ask us about it."
      />

      {/* Search + categories */}
      <div
        ref={toolbar}
        className="sticky top-[102px] z-30 lg:top-[72px] border-b border-ink/10 surface-sage"
      >
        <div className="container-x py-3">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <label className="relative block lg:w-[330px]">
              <span className="sr-only">Search products</span>
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/45" />
              <input
                type="search"
                inputMode="search"
                value={query}
                onChange={(e) => changeQuery(e.target.value)}
                placeholder="Search name or ingredient"
                className="w-full rounded-full border border-ink/15 bg-paper py-3 pl-10 pr-9 text-base outline-none transition placeholder:text-ink/85 focus:border-brand focus:ring-2 focus:ring-brand/20"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => changeQuery("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-ink/50 transition hover:bg-mist hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </label>

            <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 lg:mx-0 lg:flex-1 lg:px-0 category-filters">
              {[{ id: "all", name: "All" }, ...categories].map((c) => {
                const on = category === c.id;
                return (
                  <button
                    ref={on ? activeFilter : null}
                    key={c.id}
                    type="button"
                    onClick={() => setCategory(c.id)}
                    aria-pressed={on}
                    className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition duration-300 ${
                      on
                        ? "border-ink bg-ink text-paper"
                        : "border-ink/15 bg-paper text-ink/75 hover:border-ink/40"
                    }`}
                  >
                    {c.name}{" "}
                    <span className={on ? "text-paper/85" : "text-ink/85"}>
                      {counts[c.id]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Results */}
      <section ref={resultsSection} className="py-6 sm:py-9">
        <div className="container-x">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-4xl">
                {activeCat ? activeCat.name : "All products"}
              </h2>
              <p role="status" className="mt-2 max-w-lg text-sm text-ink/75">
                {activeCat
                  ? activeCat.blurb
                  : "Everything in the Natusz range."}{" "}
                Showing {results.length}{" "}
                {results.length === 1 ? "product" : "products"}.
              </p>
            </div>
            <label className="flex items-center gap-2 text-sm text-ink/75">
              Sort
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="rounded-full border border-ink/15 bg-paper px-4 py-2 text-sm text-ink outline-none focus:border-brand"
              >
                <option value="default">Recommended</option>
                <option value="az">Name, A to Z</option>
              </select>
            </label>
          </div>

          {!loaded ? (
            <div
              role="status"
              className="grid grid-cols-2 gap-5 sm:grid-cols-4"
            >
              <span className="sr-only">Loading products…</span>
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="aspect-square rounded-xl bg-mist motion-safe:animate-pulse"
                />
              ))}
            </div>
          ) : results.length > 0 || current ? (
            <ProductShowcase items={results} />
          ) : (
            <div className="rounded-xl bg-mist px-6 py-16 text-center">
              <h3 className="text-2xl">
                {query
                  ? `Nothing matches “${query}”`
                  : "No products in this category"}
              </h3>
              <p className="mx-auto mt-3 max-w-md text-sm text-ink/75">
                Try a different word, or ask us directly. We may be able to help
                with a product that is not listed yet.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  className="btn-outline-dark"
                  onClick={clearFilters}
                >
                  Clear filters
                </button>
                <a
                  href={whatsappLink(
                    `Hello ${site.name}, I am looking for "${query}". Could you help?`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ink"
                >
                  <WhatsAppIcon className="h-4 w-4" /> Ask on WhatsApp
                </a>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="pb-14 sm:pb-20">
        <div className="container-x">
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-mist px-6 py-8 sm:flex-row sm:items-center sm:px-10 sm:py-10">
            <div>
              <h3 className="text-xl sm:text-3xl">
                Need a bulk order or a product that is not listed?
              </h3>
              <p className="mt-2 text-sm text-ink/85">
                Tell us what you need and we will get back to you.
              </p>
            </div>
            <a
              href={generalEnquiryLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ink shrink-0"
            >
              <WhatsAppIcon className="h-4 w-4" /> Message us
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
