import type { Product } from "@/types";
import { siteConfig } from "@/data/siteConfig";

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

/**
 * Compact product card (marketplace style). The Buy button opens WhatsApp
 * with the product name and price pre-filled. No online payment.
 */
export function ProductCard({ product }: { product: Product }) {
  const hasPrice = product.price > 0;
  const message = `Hello, I'd like to buy: ${product.name}${
    hasPrice ? ` (${currencyFormatter.format(product.price)})` : ""
  }`;

  return (
    <div className="card-surface group flex flex-col overflow-hidden">
      <div className="aspect-square overflow-hidden bg-white/5">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col p-3">
        {product.category && (
          <span className="truncate font-mono text-[10px] uppercase tracking-widest2 text-brass">
            {product.category}
          </span>
        )}
        <h3 className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm font-medium leading-snug text-ivory">
          {product.name}
        </h3>
        <div className="mt-2 flex items-center justify-between gap-2">
          <span
            className={`font-mono ${
              hasPrice ? "text-base text-ivory" : "text-xs text-ash"
            }`}
          >
            {hasPrice ? currencyFormatter.format(product.price) : "Ask price"}
          </span>
          <a
            href={siteConfig.contact.whatsappHref(message)}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-sm bg-brass-gradient px-3 py-1.5 font-mono text-[11px] uppercase tracking-widest2 text-iron transition-transform hover:scale-105"
          >
            Buy
          </a>
        </div>
      </div>
    </div>
  );
}
