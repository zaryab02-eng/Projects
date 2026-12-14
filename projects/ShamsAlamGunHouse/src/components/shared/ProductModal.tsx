import { useModal } from "@/hooks/useModal";
import { useState } from "react";
import { Share2, X } from "lucide-react";
import type { Product } from "@/types";
import { currency, productWhatsappHref } from "@/lib/productWhatsapp";
import { PhotoSlider } from "@/components/shared/PhotoSlider";
import { ZoomViewer } from "@/components/shared/ZoomViewer";

export function ProductModal({
  product,
  onClose,
}: {
  product: Product;
  onClose: () => void;
}) {
  const [zoom, setZoom] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  const dialog = useModal();

  const hasPrice = product.price > 0;
  const images = product.images?.length ? product.images : [product.image];

  const share = async () => {
    const url = `${window.location.origin}/accessories?product=${encodeURIComponent(product.id)}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: product.name, text: product.name, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // cancelled or not allowed: nothing to do
    }
  };

  return (
    <>
      <dialog
        ref={dialog}
        aria-label={product.name}
        onCancel={onClose}
        className="fixed inset-0 z-[60] flex items-center justify-center bg-iron/90 p-3 backdrop-blur-sm"
        onClick={onClose}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative grid max-h-[92dvh] w-full max-w-4xl overflow-y-auto rounded-sm border border-white/10 bg-charcoal md:grid-cols-2"
        >
          <button
            aria-label="Close"
            onClick={onClose}
            className="absolute right-3 top-3 z-10 rounded-full bg-iron/80 p-3 text-ivory"
          >
            <X size={20} />
          </button>

          <div className="aspect-square min-w-0 bg-iron">
            <PhotoSlider
              key={product.id}
              images={images}
              alt={product.name}
              onImageClick={setZoom}
            />
          </div>

          <div className="flex min-w-0 flex-col p-5 sm:p-8 [overflow-wrap:anywhere]">
            {product.category && (
              <span className="font-mono text-xs uppercase tracking-widest2 text-brass-light">
                {product.category}
              </span>
            )}
            <h3 className="mt-2 pr-8 font-display text-3xl text-ivory">
              {product.name}
            </h3>
            <p className="mt-3 font-mono text-xl text-ivory">
              {hasPrice ? currency.format(product.price) : "Ask price"}
            </p>
            {product.soldOut && (
              <span className="mt-2 inline-block w-fit rounded-sm border border-white/20 px-2 py-0.5 font-mono text-xs uppercase tracking-widest2 text-ash">
                Sold out
              </span>
            )}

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

            <div className="mt-6 flex flex-wrap gap-2">
              {product.soldOut ? (
                <div
                  aria-disabled="true"
                  className="btn-primary flex-1 cursor-not-allowed opacity-50"
                >
                  Sold out
                </div>
              ) : (
                <a
                  href={productWhatsappHref(product)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary flex-1"
                >
                  Buy on WhatsApp
                </a>
              )}
              <button
                type="button"
                onClick={share}
                aria-label="Share this product"
                className="btn-ghost px-4"
              >
                <Share2 size={18} />
                <span role="status">{copied ? "Link copied" : "Share"}</span>
              </button>
            </div>
          </div>
        </div>
      </dialog>

      {zoom !== null && (
        <ZoomViewer
          images={images}
          startIndex={zoom}
          alt={product.name}
          onClose={() => setZoom(null)}
        />
      )}
    </>
  );
}
