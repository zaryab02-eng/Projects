import {
  Wrench,
  Sparkles,
  Droplets,
  Flame,
  Trees,
  ShieldCheck,
  Crosshair,
  Settings,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { whyChooseUs } from "@/data/reviews";
import { siteConfig } from "@/data/siteConfig";
import type { ServiceIconName } from "@/types";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { RevealOnScroll } from "@/components/ui/RevealOnScroll";

const iconMap: Record<ServiceIconName, LucideIcon> = {
  wrench: Wrench,
  sparkles: Sparkles,
  droplets: Droplets,
  flame: Flame,
  trees: Trees,
  "shield-check": ShieldCheck,
  crosshair: Crosshair,
  settings: Settings,
};

export function WhyChooseUs() {
  return (
    <section className="py-16 sm:py-20 bg-iron">
      <div className="container-px">
        <SectionHeading
          eyebrow="Why Choose Us"
          title="What Sets the Workshop Apart"
          description={`Reasons customers have trusted us for over ${siteConfig.trustYears} years — and keep coming back.`}
        />
      </div>

      <RevealOnScroll>
        <div
          className="archive-row"
          role="region"
          aria-label="Why choose us"
          tabIndex={0}
        >
          <div className="contents">
            {whyChooseUs.map((item) => {
              const Icon = iconMap[item.icon];
              return (
                <div
                  key={item.id}
                  className="shrink-0 w-[76vw] sm:w-[280px] snap-start"
                >
                  <div className="flex flex-col items-start gap-4 p-2 h-full">
                    <div className="border-t border-white/15 w-full pt-5">
                      <Icon size={18} className="text-brass-light" />
                    </div>
                    <h3 className="font-display text-2xl text-ivory">
                      {item.title}
                    </h3>
                    <p className="text-base text-ash leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </RevealOnScroll>
    </section>
  );
}
