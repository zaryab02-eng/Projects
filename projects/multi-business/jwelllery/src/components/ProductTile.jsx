import { useRef } from "react";
import Placeholder from "./Placeholder";
import { metaLine } from "../lib/catalog";

export default function ProductTile({
  product,
  categoryLabel,
  onOpen,
  index = 0,
}) {
  const { images = [] } = product;
  const count = images.length;
  const box = useRef(null);
  const raf = useRef(0);

  // computers: the photo tilts a little toward the mouse and a soft gold light follows it
  const onMove = (e) => {
    if (e.pointerType !== "mouse") return;
    const el = box.current;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      el.style.setProperty("--ry", `${((px - 0.5) * 9).toFixed(2)}deg`);
      el.style.setProperty("--rx", `${((0.5 - py) * 9).toFixed(2)}deg`);
      el.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
      el.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
    });
  };
  const onLeave = () => {
    cancelAnimationFrame(raf.current);
    const el = box.current;
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--rx", "0deg");
  };

  return (
    <button
      type="button"
      onClick={() =>
        onOpen({
          rect: box.current.getBoundingClientRect(),
          src: count > 0 ? images[0] : null,
        })
      }
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="rise group block w-full text-left [perspective:900px]"
      style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}
      aria-label={`Open ${product.name}`}
    >
      <div
        ref={box}
        className="tilt relative aspect-[4/5] overflow-hidden bg-smoke"
      >
        {count > 0 ? (
          <>
            <img
              src={images[0]}
              alt={product.name}
              loading="lazy"
              className={`absolute inset-0 h-full w-full object-cover transition duration-700 ${
                count > 1 ? "group-hover:opacity-0" : "group-hover:scale-105"
              }`}
            />
            {count > 1 && (
              <img
                src={images[1]}
                alt=""
                loading="lazy"
                className="absolute inset-0 h-full w-full scale-105 object-cover opacity-0 transition duration-700 group-hover:scale-100 group-hover:opacity-100"
              />
            )}
          </>
        ) : (
          <div className="absolute inset-0 transition duration-700 group-hover:scale-105">
            <Placeholder category={product.category} metal={product.metal} />
          </div>
        )}
        <span className="shine-sweep" aria-hidden="true" />
        <span className="shine-glow" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-gold/10 transition group-hover:ring-gold/50" />
        {count > 1 && (
          <span className="absolute left-2.5 top-2.5 z-10 bg-night/70 px-2 py-1 text-[0.6rem] uppercase tracking-[0.18em] text-gold-light backdrop-blur">
            {count} photos
          </span>
        )}
      </div>

      <div className="mt-4">
        <h3 className="font-serif text-[1.2rem] leading-snug text-cream transition-colors group-hover:text-gold-light">
          {product.name}
        </h3>
        <p className="mt-1.5 text-[0.62rem] uppercase tracking-[0.2em] text-gold/80">
          {categoryLabel}
        </p>
        <p className="mt-1 text-[0.8rem] text-cream/55">{metaLine(product)}</p>
      </div>
    </button>
  );
}
