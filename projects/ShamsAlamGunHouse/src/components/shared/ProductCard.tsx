import { Images } from "lucide-react";
import type { Product } from "@/types";
import { currency, productWhatsappHref } from "@/lib/productWhatsapp";

/** Compact card. Tap the photo or name for the large view. Buy goes straight to WhatsApp. */
export function ProductCard({
  product,
  onOpen,
}: {
  product: Product;
  onOpen: () => void;
}) {
  const hasPrice = product.price > 0;

  return (
    <div className="card-surface group flex flex-col overflow-hidden">
      <button
        type="button"
        onClick={onOpen}
        aria-label={`View ${product.name}`}
        className="flex flex-1 flex-col text-left"
      >
        <div className="relative aspect-square w-full overflow-hidden bg-white/5">
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className={`h-full w-full object-contain transition-transform duration-500 group-hover:scale-105 ${
              product.soldOut ? "opacity-50" : ""
            }`}
          />
          {product.soldOut && (
            <span className="absolute left-1.5 top-1.5 rounded-sm bg-iron/90 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-widest2 text-ivory">
              Sold out
            </span>
          )}
          {product.images && product.images.length > 1 && (
            <span className="absolute right-1.5 top-1.5 flex items-center gap-1 rounded-sm bg-iron/80 px-1.5 py-0.5 font-mono text-[10px] text-ivory">
              <Images size={12} /> {product.images.length}
            </span>
          )}
        </div>
        <div className="p-3 pb-0">
          {product.category && (
            <span className="block truncate font-mono text-[10px] uppercase tracking-widest2 text-brass">
              {product.category}
            </span>
          )}
          <h3 className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm font-medium leading-snug text-ivory">
            {product.name}
          </h3>
        </div>
      </button>
      <div className="flex items-center justify-between gap-2 p-3 pt-2">
        <span
          className={`font-mono ${
            hasPrice ? "text-base text-ivory" : "text-xs text-ash"
          }`}
        >
          {hasPrice ? currency.format(product.price) : "Ask price"}
        </span>
        {product.soldOut ? (
          <span className="rounded-sm border border-white/15 px-3 py-1.5 font-mono text-[11px] uppercase tracking-widest2 text-ash">
            Sold out
          </span>
        ) : (
          <a
            href={productWhatsappHref(product)}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-sm bg-brass-gradient px-3 py-1.5 font-mono text-[11px] uppercase tracking-widest2 text-iron transition-transform hover:scale-105"
          >
            Buy
          </a>
        )}
      </div>
    </div>
  );
}
