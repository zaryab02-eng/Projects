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
        <div className="aspect-square w-full overflow-hidden bg-white/5">
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
          />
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
        <a
          href={productWhatsappHref(product)}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-sm bg-brass-gradient px-3 py-1.5 font-mono text-[11px] uppercase tracking-widest2 text-iron transition-transform hover:scale-105"
        >
          Buy
        </a>
      </div>
    </div>
  );
}
