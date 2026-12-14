import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useProducts } from "@/lib/useContent";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FilterBar } from "@/components/ui/FilterBar";
import { ProductCard } from "@/components/shared/ProductCard";
import { ProductModal } from "@/components/shared/ProductModal";

export function AccessoriesShop() {
  const { items, loading, siteCategories } = useProducts();
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [params, setParams] = useSearchParams();

  const selected = items.find((p) => p.id === params.get("product")) || null;

  // Every category from the admin app, plus any a product already uses.
  const categories = useMemo(
    () =>
      Array.from(
        new Set([
          ...siteCategories,
          ...items.map((p) => p.category).filter(Boolean),
        ]),
      ),
    [items, siteCategories],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter(
      (p) =>
        (category === "All" || p.category === category) &&
        (!q ||
          `${p.name} ${p.description} ${p.category}`.toLowerCase().includes(q)),
    );
  }, [items, category, query]);

  return (
    <section id="shop" className="bg-iron py-5 sm:py-8">
      <div className="container-px">
        <SectionHeading
          compact
          eyebrow="Accessories Shop"
          title="Field-Ready Gear"
          description="Legal for civilian purchase in India. Tap Buy to order on WhatsApp."
        />

        <FilterBar
          categories={categories}
          category={category}
          onCategory={setCategory}
          query={query}
          onQuery={setQuery}
          placeholder="Search products"
          loading={loading}
          count={filtered.length}
        />

        {loading ? (
          <p
            role="status"
            className="min-h-[70svh] py-16 text-center text-lg text-ash"
          >
            Loading products…
          </p>
        ) : filtered.length === 0 ? (
          <p role="status" className="py-16 text-center text-lg text-ash">
            No products found.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-5">
            {filtered.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onOpen={() => setParams({ product: product.id })}
              />
            ))}
          </div>
        )}
      </div>

      {selected && (
        <ProductModal product={selected} onClose={() => setParams({})} />
      )}
    </section>
  );
}
