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
    <div className="pt-[104px] lg:pt-20 bg-iron">
      <div className="sticky top-[104px] lg:top-20 z-40 border-b border-white/10 bg-iron/95 backdrop-blur-md">
        <div className="container-px py-2.5">
          <div
            role="tablist"
            aria-label="Gallery sections"
            className="mx-auto flex max-w-md gap-1 rounded-sm border border-white/10 bg-charcoal p-1"
          >
            {tabs.map(({ id, label, Icon, count, loading }) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active === id}
                onClick={() => choose(id)}
                className={`flex flex-1 items-center justify-center gap-2 rounded-sm py-2.5 text-sm font-medium tracking-wide transition-colors ${
                  active === id
                    ? "bg-brass text-iron"
                    : "text-ivory/70 hover:text-brass-light"
                }`}
              >
                <Icon size={16} />
                {label}
                {!loading && count > 0 && (
                  <span
                    className={`font-mono text-[11px] ${
                      active === id ? "text-iron/70" : "text-ash"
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

      <div role="tabpanel" className={active === "photos" ? "" : "hidden"}>
        <WorkshopGallery />
      </div>
      <div
        role="tabpanel"
        className={active === "restorations" ? "" : "hidden"}
      >
        <BeforeAfterGallery />
      </div>
    </div>
  );
}
