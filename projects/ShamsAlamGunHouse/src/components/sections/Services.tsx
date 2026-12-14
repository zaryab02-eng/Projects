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
import { services } from "@/data/services";
import type { ServiceIconName } from "@/types";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { RevealOnScroll } from "@/components/ui/RevealOnScroll";

/** Maps the string icon names stored in data/services.ts to actual lucide components. */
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

export function Services() {
  return (
    <section id="services" className="py-16 sm:py-20 bg-iron">
      <div className="container-px">
        <SectionHeading
          eyebrow="What We Do"
          title="Services, Performed to One Standard"
          description="From routine servicing to full restoration, every job is handled by the same hands and held to the same standard."
        />
      </div>

      <RevealOnScroll>
        <div
          className="archive-row"
          role="region"
          aria-label="Services"
          tabIndex={0}
        >
          {services.map((service) => {
            const Icon = iconMap[service.icon];
            return (
              <div
                key={service.id}
                className="shrink-0 w-[80vw] sm:w-[320px] snap-start"
              >
                <div className="card-surface p-6 h-full flex flex-col">
                  <div className="mb-6">
                    <Icon size={20} className="text-brass-light" />
                  </div>
                  <h3 className="font-display text-2xl text-ivory mb-2">
                    {service.title}
                  </h3>
                  <p className="text-base text-ash leading-relaxed">
                    {service.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </RevealOnScroll>
    </section>
  );
}
