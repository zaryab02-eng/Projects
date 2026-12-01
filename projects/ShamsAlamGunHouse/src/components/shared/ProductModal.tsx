import { useEffect } from "react";
import { X } from "lucide-react";
import type { Product } from "@/types";
import { currency, productWhatsappHref } from "@/lib/productWhatsapp";
import { PhotoSlider } from "@/components/shared/PhotoSlider";

export function ProductModal({
  product,
  onClose,
}: {
  product: Product;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const hasPrice = product.price > 0;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-iron/90 p-3 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={product.name}
        onClick={(e) => e.stopPropagation()}
        className="relative grid max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-sm border border-white/10 bg-charcoal md:grid-cols-2"
      >
        <button
          aria-label="Close"
          onClick={onClose}
          className="absolute right-3 top-3 z-10 rounded-full bg-iron/80 p-2 text-ivory"
        >
          <X size={20} />
        </button>

        <div className="aspect-square bg-white/5">
          <PhotoSlider
            key={product.id}
            images={product.images?.length ? product.images : [product.image]}
            alt={product.name}
          />
        </div>

        <div className="flex flex-col p-5 sm:p-6">
          {product.category && (
            <span className="font-mono text-[11px] uppercase tracking-widest2 text-brass">
              {product.category}
            </span>
          )}
          <h3 className="mt-2 pr-8 font-display text-2xl text-ivory">
            {product.name}
          </h3>
          <p className="mt-3 font-mono text-xl text-ivory">
            {hasPrice ? currency.format(product.price) : "Ask price"}
          </p>

          {product.description && (
            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-ash">
              {product.description}
            </p>
          )}

          {product.details && product.details.length > 0 && (
            <dl className="mt-4 divide-y divide-white/10 border-y border-white/10 text-sm">
              {product.details.map((d, i) => (
                <div key={i} className="flex gap-3 py-2">
                  <dt className="w-28 shrink-0 text-ash">{d.label}</dt>
                  <dd className="text-ivory">{d.value}</dd>
                </div>
              ))}
            </dl>
          )}

          <a
            href={productWhatsappHref(product)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary mt-6 w-full"
          >
            Buy on WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
