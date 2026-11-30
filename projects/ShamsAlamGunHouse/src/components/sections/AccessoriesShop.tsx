import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useProducts } from "@/lib/useContent";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FilterBar } from "@/components/ui/FilterBar";
import { ProductCard } from "@/components/shared/ProductCard";
import { ProductModal } from "@/components/shared/ProductModal";

export function AccessoriesShop() {
  const { items, loading } = useProducts();
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [params, setParams] = useSearchParams();

  const selected = items.find((p) => p.id === params.get("product")) || null;

  const categories = useMemo(
    () => Array.from(new Set(items.map((p) => p.category).filter(Boolean))),
    [items],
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
    <section
      id="shop"
      className="scroll-mt-[152px] lg:scroll-mt-32 py-16 sm:py-20 bg-iron"
    >
      <div className="container-px">
        <SectionHeading
          eyebrow="Accessories Shop"
          title="Field-Ready Gear"
          description="Every accessory we stock is legal for civilian purchase in India. Tap Buy to order on WhatsApp. No online payment needed."
        />

        <FilterBar
          categories={categories}
          category={category}
          onCategory={setCategory}
          query={query}
          onQuery={setQuery}
          placeholder="Search products"
          count={filtered.length}
        />

        {loading ? (
          <p className="py-16 text-center text-ash">Loading products…</p>
        ) : filtered.length === 0 ? (
          <p className="py-16 text-center text-ash">No products found.</p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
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
