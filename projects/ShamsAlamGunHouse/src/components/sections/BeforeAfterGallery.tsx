import { useMemo, useState } from "react";
import { useRestorations } from "@/lib/useContent";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FilterBar } from "@/components/ui/FilterBar";
import { BeforeAfterSlider } from "@/components/shared/BeforeAfterSlider";

const LIMIT = 6;

export function BeforeAfterGallery() {
  const { items, loading } = useRestorations();
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [showAll, setShowAll] = useState(false);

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
          `${p.title} ${p.description} ${p.category} ${p.workPerformed.join(" ")}`
            .toLowerCase()
            .includes(q)),
    );
  }, [items, category, query]);

  const visible = showAll ? filtered : filtered.slice(0, LIMIT);

  return (
    <section id="restorations" className="bg-charcoal py-5 sm:py-8">
      <div className="container-px">
        <SectionHeading
          compact
          eyebrow="Restoration Highlights"
          title="Before & After"
          description="Drag the slider on any project to see the transformation."
        />

        <FilterBar
          categories={categories}
          category={category}
          onCategory={(c) => {
            setCategory(c);
            setShowAll(false);
          }}
          query={query}
          onQuery={(q) => {
            setQuery(q);
            setShowAll(false);
          }}
          placeholder="Search projects"
          loading={loading}
          count={filtered.length}
        />

        {loading ? (
          <p
            role="status"
            className="min-h-[70svh] py-16 text-center text-lg text-ash"
          >
            Loading projects…
          </p>
        ) : filtered.length === 0 ? (
          <p role="status" className="py-16 text-center text-lg text-ash">
            No projects found.
          </p>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((project) => (
                <div key={project.id} className="bg-iron p-3 pb-5">
                  <BeforeAfterSlider
                    beforeImage={project.beforeImage}
                    afterImage={project.afterImage}
                    altText={project.title}
                  />
                  <div className="px-1 pt-4">
                    {project.category && (
                      <span className="font-mono text-xs uppercase tracking-widest2 text-brass-light">
                        {project.category}
                      </span>
                    )}
                    <h3 className="mt-1 font-display text-xl text-ivory">
                      {project.title}
                    </h3>
                    {project.description && (
                      <p className="mt-1 line-clamp-2 text-sm text-ash">
                        {project.description}
                      </p>
                    )}
                    {project.workPerformed.length > 0 && (
                      <ul className="mt-3 flex flex-wrap gap-1.5">
                        {project.workPerformed.slice(0, 3).map((item) => (
                          <li
                            key={item}
                            className="rounded-sm border border-white/10 px-2 py-0.5 font-mono text-xs uppercase tracking-wide text-ash"
                          >
                            {item}
                          </li>
                        ))}
                        {project.workPerformed.length > 3 && (
                          <li className="px-1 py-0.5 font-mono text-xs text-ash">
                            +{project.workPerformed.length - 3} more
                          </li>
                        )}
                      </ul>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {filtered.length > LIMIT && (
              <div className="mt-6 text-center">
                <button
                  type="button"
                  onClick={() => setShowAll((v) => !v)}
                  className="btn-ghost"
                >
                  {showAll
                    ? "Show fewer"
                    : `Show all ${filtered.length} projects`}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
