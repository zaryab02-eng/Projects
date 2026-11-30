import { useEffect, useMemo, useState } from "react";
import { X } from "lucide-react";
import { useGallery } from "@/lib/useContent";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FilterBar } from "@/components/ui/FilterBar";

export function WorkshopGallery() {
  const { items, loading } = useGallery();
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  const categories = useMemo(
    () => Array.from(new Set(items.map((i) => i.category).filter(Boolean))),
    [items],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter(
      (i) =>
        (category === "All" || i.category === category) &&
        (!q || `${i.alt} ${i.category}`.toLowerCase().includes(q)),
    );
  }, [items, category, query]);

  const open = items.find((i) => i.id === openId) || null;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenId(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <section id="gallery" className="py-16 sm:py-20 bg-iron">
      <div className="container-px">
        <SectionHeading
          eyebrow="Inside the Workshop"
          title="Photo Gallery"
          description="An honest look at the bench behind every restoration."
        />

        <FilterBar
          categories={categories}
          category={category}
          onCategory={setCategory}
          query={query}
          onQuery={setQuery}
          placeholder="Search photos"
          count={filtered.length}
        />

        {loading ? (
          <p className="py-16 text-center text-ash">Loading photos…</p>
        ) : filtered.length === 0 ? (
          <p className="py-16 text-center text-ash">No photos found.</p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {filtered.map((img) => (
              <button
                key={img.id}
                onClick={() => setOpenId(img.id)}
                className="group relative aspect-square overflow-hidden rounded-sm border border-white/5 bg-charcoal"
              >
                <img
                  src={img.src}
                  alt={img.alt}
                  loading="lazy"
                  className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
                />
                {img.category && (
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-iron/90 to-transparent px-2 pb-2 pt-6 text-left font-mono text-[10px] uppercase tracking-widest2 text-brass-light">
                    {img.category}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {open && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-iron/95 p-4"
          onClick={() => setOpenId(null)}
        >
          <button
            aria-label="Close photo"
            className="absolute right-4 top-4 rounded-full bg-charcoal p-2 text-ivory"
            onClick={() => setOpenId(null)}
          >
            <X size={22} />
          </button>
          <figure
            className="max-h-full max-w-4xl"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={open.src}
              alt={open.alt}
              className="max-h-[80vh] w-auto rounded-sm object-contain"
            />
            <figcaption className="mt-3 text-center text-sm text-ash">
              {open.alt}
            </figcaption>
          </figure>
        </div>
      )}
    </section>
  );
}
