import { useEffect, useRef, useState } from "react";
import { prefersReduced } from "../lib/device";
import Placeholder from "./Placeholder";
import useReveal from "../lib/useReveal";
import { isSampleImage, metaLine } from "../lib/catalog";
import { preloadImages } from "../lib/preload";

// One piece in the Collection gallery.
// - reveals in column order as it scrolls into view
// - the picture drifts slightly inside its frame as you scroll (--py is set by the Collection page)
// - computers: tilts toward the mouse, gold light and shine on hover
export default function ProductTile({
  product,
  categoryLabel,
  onOpen,
  index = 0,
}) {
  const { images = [] } = product;
  const count = images.length;
  const [failed, setFailed] = useState(false);
  const [preview, setPreview] = useState(false);
  const [ready, setReady] = useState(false);
  const box = useRef(null);
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const reveal = useReveal(0.1);

  const onMove = (e) => {
    if (e.pointerType !== "mouse" || prefersReduced()) return;
    const el = box.current;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      el.style.setProperty("--ry", `${((px - 0.5) * 8).toFixed(2)}deg`);
      el.style.setProperty("--rx", `${((0.5 - py) * 8).toFixed(2)}deg`);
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
      ref={reveal}
      type="button"
      onClick={() =>
        onOpen({
          rect: box.current.getBoundingClientRect(),
          src: count > 0 && !failed ? images[0] : null,
        })
      }
      onPointerEnter={() => preloadImages(images)}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="reveal group block w-full text-left [perspective:900px] [--d:var(--delay)] lg:[--d:var(--desktop-delay)]"
      style={{
        "--delay": `${((index % 3) || 0) * 75}ms`,
        "--desktop-delay": `${((index % 4) || 0) * 75}ms`,
      }}
      aria-label={`Open ${product.name}`}
    >
      <div
        ref={box}
        className="tilt relative aspect-[4/5] overflow-hidden rounded-t-[50%_40%]"
      >
        <div
          className="tile-par absolute inset-0 will-change-transform"
          style={{
            transform:
              "translate3d(0, calc(var(--py, 0) * -4%), 0) scale(1.09)",
          }}
        >
          {count > 0 && !failed ? (
            <>
              <img
                src={images[0]}
                data-necklace={product.category === "necklaces" && isSampleImage(images[0]) || undefined}
                onError={() => setFailed(true)}
                onLoad={() => setReady(true)}
                alt={isSampleImage(images[0]) ? `Illustration of ${product.name}` : product.name}
                loading={index < 6 ? "eager" : "lazy"}
                decoding="async"
                className={`absolute inset-0 h-full w-full object-cover transition duration-700 ${
                  !ready ? "opacity-0" : preview ? "group-hover:opacity-0" : "group-hover:scale-105"
                }`}
              />
              {count > 1 && (
                <img
                  src={images[1]}
                  onLoad={() => setPreview(true)}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className={`absolute inset-0 h-full w-full scale-105 object-cover opacity-0 transition duration-700 ${preview ? "group-hover:scale-100 group-hover:opacity-100" : ""}`}
                />
              )}
            </>
          ) : (
            <div className="absolute inset-0 transition duration-700 group-hover:scale-105">
              <Placeholder category={product.category} metal={product.metal} />
            </div>
          )}
        </div>
        <span className="shine-sweep" aria-hidden="true" />
        <span className="shine-glow" aria-hidden="true" />
        {count > 1 && (
          <span className="absolute left-2.5 top-2.5 z-10 bg-night/70 px-2 py-1 label uppercase tracking-[0.18em] text-gold-light backdrop-blur">
            {count} photos
          </span>
        )}
      </div>

      <div className="mt-3.5 md:mt-4">
        <h3 className="font-serif piece-name text-cream transition-colors group-hover:text-gold-light">
          {product.name}
        </h3>
        <p className="mt-1.5 label text-gold">
          {categoryLabel}{isSampleImage(images[0]) && " · Sample"}
        </p>
        <p className="mt-1 caption text-cream/75">{metaLine(product)}</p>
      </div>
    </button>
  );
}
