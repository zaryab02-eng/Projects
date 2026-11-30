import { useEffect, useState } from "react";
import { Hammer, ShoppingBag } from "lucide-react";
import { BeforeAfterGallery } from "@/components/sections/BeforeAfterGallery";
import { AccessoriesShop } from "@/components/sections/AccessoriesShop";

type Tab = "restorations" | "shop";

export function RestorationsPage() {
  const [active, setActive] = useState<Tab>("restorations");

  useEffect(() => {
    const onScroll = () => {
      const shop = document.getElementById("shop");
      if (!shop) return;
      const top = shop.getBoundingClientRect().top;
      setActive(top < window.innerHeight * 0.45 ? "shop" : "restorations");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const go = (id: Tab) =>
    document
      .getElementById(id)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });

  const tabs: { id: Tab; label: string; Icon: typeof Hammer }[] = [
    { id: "restorations", label: "Restorations", Icon: Hammer },
    { id: "shop", label: "Accessories", Icon: ShoppingBag },
  ];

  return (
    <div className="pt-[104px] lg:pt-20">
      <div className="sticky top-[104px] lg:top-20 z-40 border-b border-white/10 bg-iron/95 backdrop-blur-md">
        <div className="container-px flex">
          {tabs.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => go(id)}
              className={`flex flex-1 items-center justify-center gap-2 border-b-2 py-3 text-sm font-medium tracking-wide transition-colors ${
                active === id
                  ? "border-brass text-brass-light"
                  : "border-transparent text-ivory/70"
              }`}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </div>
      </div>

      <BeforeAfterGallery />
      <AccessoriesShop />
    </div>
  );
}
