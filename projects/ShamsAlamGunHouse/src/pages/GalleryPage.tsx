import { useSearchParams } from "react-router-dom";
import { Hammer, Images } from "lucide-react";
import { BeforeAfterGallery } from "@/components/sections/BeforeAfterGallery";
import { WorkshopGallery } from "@/components/sections/WorkshopGallery";
import { useGallery, useRestorations } from "@/lib/useContent";

type Tab = "photos" | "restorations";

export function GalleryPage() {
  const [params, setParams] = useSearchParams();
  // Photos is the default; only ?tab=restorations opens the other one.
  const active: Tab =
    params.get("tab") === "restorations" ? "restorations" : "photos";

  // Both hooks share the cached fetch used by the sections: no extra reads.
  const gallery = useGallery();
  const restorations = useRestorations();

  const choose = (tab: Tab) => {
    if (tab === active) return;
    setParams({ tab }, { replace: true });
    window.scrollTo({ top: 0 });
  };

  const tabs: {
    id: Tab;
    label: string;
    Icon: typeof Hammer;
    count: number;
    loading: boolean;
  }[] = [
    {
      id: "photos",
      label: "Photos",
      Icon: Images,
      count: gallery.items.length,
      loading: gallery.loading,
    },
    {
      id: "restorations",
      label: "Restorations",
      Icon: Hammer,
      count: restorations.items.length,
      loading: restorations.loading,
    },
  ];

  return (
    <div className="min-h-svh pt-[var(--header)] bg-iron">
      <div className="sticky top-[var(--header)] z-40 border-b border-white/10 bg-iron">
        <div className="container-px py-2.5">
          <div
            role="tablist"
            aria-label="Gallery sections"
            className="flex max-w-md gap-2"
          >
            {tabs.map(({ id, label, Icon, count, loading }) => (
              <button
                key={id}
                type="button"
                role="tab"
                id={`tab-${id}`}
                aria-controls={`panel-${id}`}
                tabIndex={active === id ? 0 : -1}
                onKeyDown={(event) => {
                  if (
                    !["ArrowRight", "ArrowLeft", "Home", "End"].includes(
                      event.key,
                    )
                  )
                    return;
                  event.preventDefault();
                  const next =
                    event.key === "Home"
                      ? "photos"
                      : event.key === "End"
                        ? "restorations"
                        : id === "photos"
                          ? "restorations"
                          : "photos";
                  document.getElementById(`tab-${next}`)?.focus();
                  choose(next);
                }}
                aria-selected={active === id}
                onClick={() => choose(id)}
                className={`flex flex-1 items-center justify-center gap-1 sm:gap-2 border-b-2 py-2.5 text-sm font-medium tracking-wide transition-colors ${
                  active === id
                    ? "border-brass text-ivory"
                    : "border-transparent text-ash hover:text-brass-light"
                }`}
              >
                <Icon className="hidden min-[360px]:block" size={16} />
                {label}
                {!loading && count > 0 && (
                  <span
                    className={`font-mono text-[11px] ${
                      active === id ? "text-brass-light" : "text-ash"
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div
        role="tabpanel"
        id="panel-photos"
        aria-labelledby="tab-photos"
        className={active === "photos" ? "" : "hidden"}
      >
        <WorkshopGallery />
      </div>
      <div
        role="tabpanel"
        id="panel-restorations"
        aria-labelledby="tab-restorations"
        className={active === "restorations" ? "" : "hidden"}
      >
        <BeforeAfterGallery />
      </div>
    </div>
  );
}
