import { useModal } from "@/hooks/useModal";
import { useMemo, useState } from "react";
import { Images, X } from "lucide-react";
import { useGallery } from "@/lib/useContent";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FilterBar } from "@/components/ui/FilterBar";
import { PhotoSlider } from "@/components/shared/PhotoSlider";
import { ZoomViewer } from "@/components/shared/ZoomViewer";

export function WorkshopGallery() {
  const { items, loading } = useGallery();
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [zoom, setZoom] = useState<number | null>(null);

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
  const openImages = open
    ? open.images?.length
      ? open.images
      : [open.src]
    : [];

  const dialog = useModal(Boolean(open));
  const closePhoto = () => {
    setZoom(null);
    setOpenId(null);
  };

  return (
    <section id="gallery" className="bg-iron py-5 sm:py-8">
      <div className="container-px">
        <SectionHeading
          compact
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
          loading={loading}
          count={filtered.length}
        />

        {loading ? (
          <p
            role="status"
            className="min-h-[70svh] py-16 text-center text-lg text-ash"
          >
            Loading photos…
          </p>
        ) : filtered.length === 0 ? (
          <p role="status" className="py-16 text-center text-lg text-ash">
            No photos found.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-5">
            {filtered.map((img) => (
              <button
                key={img.id}
                onClick={(event) => {
                  event.currentTarget.focus({ preventScroll: true });
                  setOpenId(img.id);
                }}
                className="relative flex min-w-0 flex-col overflow-hidden bg-charcoal transition-colors hover:bg-gunmetal"
              >
                <img
                  src={img.src}
                  alt={img.alt}
                  loading="lazy"
                  className="aspect-square w-full object-contain"
                />
                {img.images && img.images.length > 1 && (
                  <span className="absolute right-1.5 top-1.5 flex items-center gap-1 rounded-sm bg-iron/80 px-1.5 py-0.5 font-mono text-xs text-ivory">
                    <Images size={12} /> {img.images.length}
                  </span>
                )}
                {img.category && (
                  <span className="block w-full p-2 truncate text-left font-mono text-xs uppercase tracking-widest2 text-brass-light">
                    {img.category}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {open && (
        <dialog
          ref={dialog}
          aria-label={open.alt}
          onCancel={closePhoto}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-iron/95 p-4"
          onClick={closePhoto}
        >
          <button
            aria-label="Close photo"
            className="absolute right-4 top-4 z-10 rounded-full bg-charcoal p-3 text-ivory"
            onClick={closePhoto}
          >
            <X size={22} />
          </button>
          <figure
            className="max-h-full max-w-4xl overflow-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-[70dvh] w-[90vw] max-w-3xl">
              <PhotoSlider
                key={open.id}
                images={openImages}
                alt={open.alt}
                onImageClick={setZoom}
              />
            </div>
            <figcaption className="mt-3 text-center text-sm text-ash">
              {open.alt}
            </figcaption>
          </figure>
        </dialog>
      )}

      {open && zoom !== null && (
        <ZoomViewer
          images={openImages}
          startIndex={zoom}
          alt={open.alt}
          onClose={() => setZoom(null)}
        />
      )}
    </section>
  );
}
