import { Star } from "lucide-react";
import { reviewScreenshots, googleRating } from "@/data/reviews";
import { siteConfig } from "@/data/siteConfig";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { RevealOnScroll } from "@/components/ui/RevealOnScroll";

export function Reviews() {
  return (
    <section id="reviews" className="py-16 sm:py-20 bg-iron">
      <div className="container-px grid items-center md:grid-cols-[1.5fr_1fr]">
        <SectionHeading
          align="left"
          eyebrow="Customer Reviews"
          title="Trusted by Hundreds of Customers"
        />

        <RevealOnScroll className="flex flex-col items-start gap-2 mb-8 md:items-end">
          <div className="flex gap-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} size={22} className="fill-brass text-brass" />
            ))}
          </div>
          <p className="font-display text-2xl text-ivory">
            {googleRating.average} Google Rating
          </p>
          <p className="text-sm text-ash">
            Based on {googleRating.totalReviews}+ reviews
          </p>
          <a
            href={siteConfig.links.googleReviews}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost mt-4 !py-2.5 !px-6"
          >
            View on Google
          </a>
        </RevealOnScroll>
      </div>

      <RevealOnScroll>
        <div
          className="archive-row"
          role="region"
          aria-label="Customer reviews"
          tabIndex={0}
        >
          {reviewScreenshots.map((shot) => (
            <div
              key={shot.id}
              className="shrink-0 w-[85vw] sm:w-[420px] snap-start"
            >
              <div className="card-surface overflow-hidden">
                <img
                  src={shot.image}
                  alt={shot.alt}
                  loading="lazy"
                  className="w-full aspect-[1.6] object-contain block"
                />
              </div>
            </div>
          ))}
        </div>
      </RevealOnScroll>
    </section>
  );
}
