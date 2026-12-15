import { ArrowUpRight, Images } from "lucide-react";
import ProductVisual from "./ProductVisual";
import WhatsAppIcon from "./WhatsAppIcon";
import { useContent } from "../lib/content";
import { productEnquiryLink } from "../lib/whatsapp";

// A detail named Price, MRP, Cost or Rate is shown in bold
const isPrice = (label) => /\b(price|mrp|cost|rate)\b/i.test(label || "");
// A plain number like 250 or 1,250 gets the rupee sign: ₹250. Anything else is left as typed.
const formatPrice = (v) => {
  const s = String(v).trim();
  return /^\d[\d,.]*\s*(\/-)?$/.test(s) ? `₹${s}` : s;
};

// Details the owner added in the admin app. Older products fall back to form / pack / composition.
function getDetails(p) {
  if (Array.isArray(p.details))
    return p.details.filter((d) => d && d.label && d.value);
  return [
    ["Form", p.form],
    ["Pack size", p.pack],
    ["Composition", p.composition],
  ]
    .filter(([, v]) => v)
    .map(([label, value]) => ({ label, value }));
}

export default function ProductCard({ product, onOpen }) {
  const { getCategory } = useContent();
  const cat = getCategory(product.category);

  // Short summary under the name: price first (if any), then other short details. Long ones stay in the pop-up.
  const short = getDetails(product).filter((d) => String(d.value).length <= 30);
  const price = short.find((d) => isPrice(d.label));
  const summary = (
    price ? [price, ...short.filter((d) => d !== price)] : short
  ).slice(0, 2);

  return (
    <article className="product-card group relative flex h-full min-w-0 flex-col bg-deep text-paper">
      <a
        href={`/products/${product.slug}`}
        onClick={(e) => {
          if (
            e.metaKey ||
            e.ctrlKey ||
            e.shiftKey ||
            e.altKey ||
            e.button !== 0
          )
            return;
          e.preventDefault();
          onOpen(product);
        }}
        className="block aspect-square w-full text-left"
        aria-label={`View details of ${product.name}`}
      >
        <div
          className={`aspect-square overflow-hidden rounded-xl bg-mist ${product.image ? "" : "p-6"}`}
        >
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              loading="lazy"
              className="h-full w-full object-contain"
            />
          ) : (
            <ProductVisual product={product} color={cat?.color} />
          )}
        </div>
        {product.images?.length > 1 && (
          <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-paper/90 px-2 py-1 text-xs font-semibold text-ink shadow">
            <Images className="h-3.5 w-3.5" /> {product.images.length}
          </span>
        )}
        <span className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-paper text-ink shadow-sm transition group-hover:bg-ink group-hover:text-white">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </a>

      <div className="flex flex-1 flex-col p-3 sm:p-5">
        <p className="text-xs font-semibold text-[#95ded2]">
          {product.featured && (
            <span className="mr-1 text-paper">★ Featured ·</span>
          )}{" "}
          {cat?.name}
        </p>
        <h3 className="mt-1 font-display text-base leading-snug sm:mt-1.5 sm:text-2xl">
          {product.name}
        </h3>
        {summary.length > 0 && (
          <p className="mt-2 text-sm text-paper/85">
            {summary.map((d, i) => (
              <span key={`${d.label}-${i}`}>
                {i > 0 && ", "}
                <span className={isPrice(d.label) ? "font-bold text-paper" : ""}>
                  {isPrice(d.label) ? formatPrice(d.value) : d.value}
                </span>
              </span>
            ))}
          </p>
        )}
        <div className="h-5" />
        <a
          href={productEnquiryLink(product, cat?.name)}
          target="_blank"
          rel="noopener noreferrer"
          className="relative mt-auto inline-flex items-center justify-center gap-1.5 rounded-full border border-paper/40 px-3 py-2 text-xs font-semibold text-paper transition duration-300 hover:border-paper hover:bg-paper hover:text-ink sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm"
        >
          <WhatsAppIcon className="h-4 w-4" />
          Enquire<span className="hidden sm:inline"> on WhatsApp</span>
        </a>
      </div>
    </article>
  );
}
