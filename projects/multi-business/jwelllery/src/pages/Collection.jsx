import useMedia from "../lib/useMedia";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useSearchParams } from "react-router-dom";
import ProductTile from "../components/ProductTile";
import Lightbox from "../components/Lightbox";
import SplitReveal from "../components/SplitReveal";
import { gsap } from "../lib/gsap";
import { getCatalog, categoryName } from "../lib/catalog";

// The gliding filter uses GSAP's Flip plugin. It is loaded on its own; if it ever fails to load,
// the page still works (the tiles just change without gliding).
let Flip = null;
import("gsap/Flip")
  .then((m) => {
    Flip = m.Flip || m.default || null;
    if (Flip) gsap.registerPlugin(Flip);
  })
  .catch(() => {
    Flip = null;
  });

export default function Collection() {
  const { categories, products } = useMemo(getCatalog, []);
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(null);
  const reduce = useMedia("(prefers-reduced-motion: reduce)");

  const grid = useRef(null);
  const flipState = useRef(null);
  const tabWrap = useRef(null);
  const tabs = useRef({});
  const indicator = useRef(null);
  const firstRun = useRef(true);
  const search = useRef(null);
  const parallax = useRef(() => {});

  const requested = params.get("c");

  // only offer categories that have at least one product, with their counts
  const usable = useMemo(() => {
    const n = {};
    products.forEach((p) => (n[p.category] = (n[p.category] || 0) + 1));
    return categories
      .filter((c) => n[c.id])
      .map((c) => ({ ...c, count: n[c.id] }));
  }, [categories, products]);

  const cat = usable.some(c => c.id === requested) ? requested : "all";
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (cat !== "all" && p.category !== cat) return false;
      if (!q) return true;
      const hay = [
        p.name,
        categoryName(categories, p.category),
        p.metal,
        p.purity,
        p.description,
        p.weight,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      // match the start of a word, so "ring" finds Ring but not Earring
      const words = hay.split(/[^\p{L}\p{N}.]+/u);
      return q.split(/\s+/).every(term => words.some(word => word.startsWith(term)));
    });
  }, [products, categories, cat, query]);

  const shownIndex = useMemo(
    () => new Map(shown.map((p, i) => [p.id, i])),
    [shown],
  );

  // the number of pieces rolls up or down (kept in React state, so nothing edits the page text by hand)
  const count = useRef(null);
  useLayoutEffect(() => {
    const el = count.current;
    if (reduce) {
      el.textContent = shown.length;
      return;
    }
    const tween = gsap.to(el, {
      textContent: shown.length, snap: { textContent: 1 },
      duration: .38, ease: "power2.out",
    });
    return () => tween.kill();
  }, [shown.length, reduce]);

  const capture = () => {
    try {
      if (reduce || !Flip || !grid.current) return;
      const tiles = grid.current.querySelectorAll(".tile");
      Flip.killFlipsOf(tiles);
      flipState.current = Flip.getState(tiles);
    } catch {
      flipState.current = null;
    }
  };

  const setCat = (v) => {
    if (v === cat) return;
    capture();
    if (v === "all") setParams({});
    else setParams({ c: v });
  };
  const onQuery = (e) => {
    capture();
    setQuery(e.target.value);
  };
  const filtered = cat !== "all" || query.trim() !== "";
  const clear = () => {
    capture();
    search.current?.focus({ preventScroll: true });
    setQuery("");
    setParams({});
  };

  useLayoutEffect(() => {
    const state = flipState.current;
    flipState.current = null;
    if (!state || !Flip) return;
    try {
      const animation = Flip.from(state, {
        duration: .62,
        ease: "power3.inOut",
        stagger: 0.03,
        scale: true,
        absoluteOnLeave: true,
        onEnter: (els) =>
          gsap.fromTo(
            els,
            { opacity: 0, scale: 0.88, y: 28 },
            {
              opacity: 1,
              scale: 1,
              y: 0,
              duration: .55,
              delay: .12,
              stagger: .025,
              ease: "power3.out",
            },
          ),
        onLeave: (els) =>
          gsap.to(els, {
            opacity: 0,
            scale: 0.88,
            duration: .24,
            ease: "power2.in",
          }),
        onComplete: () => parallax.current(),
      });
      parallax.current();
      return () => animation.progress(1).kill();
    } catch {
      /* the tiles simply change without gliding */
    }
    parallax.current();
  }, [cat, query]);

  // gold underline that slides to the chosen tab, and the tab row centres itself on phones
  const moveIndicator = useCallback(
    (animate) => {
      const b = tabs.current[cat];
      const w = tabWrap.current;
      const ind = indicator.current;
      if (!b || !w || !ind) return;
      const x = b.offsetLeft;
      const wd = b.offsetWidth;
      if (animate && !reduce)
        gsap.to(ind, { x, width: wd, overwrite: true, duration: .44, ease: "power3.inOut" });
      else gsap.set(ind, { x, width: wd });
      if (typeof w.scrollTo === "function") {
        w.scrollTo({
          left: Math.max(0, x - w.clientWidth / 2 + wd / 2),
          behavior: animate && !reduce ? "smooth" : "auto",
        });
      }
    },
    [cat, reduce],
  );

  useLayoutEffect(() => {
    moveIndicator(!firstRun.current);
    firstRun.current = false;
  }, [moveIndicator]);

  useEffect(() => {
    let alive = true;
    const again = () => {
      if (alive) moveIndicator(false);
    };
    window.addEventListener("resize", again);
    try {
      document.fonts?.ready?.then(again);
    } catch {
      /* ignore */
    }
    return () => {
      alive = false;
      window.removeEventListener("resize", again);
    };
  }, [moveIndicator]);

  // pictures drift a little inside their frames while you scroll
  useEffect(() => {
    if (reduce) return;
    let raf = 0;
    let alive = true;
    const update = () => {
      raf = 0;
      const g = grid.current;
      if (!alive || !g) return;
      const vh = window.innerHeight;
      g.querySelectorAll(".tile:not(.hidden) .tile-par").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -120 || r.top > vh + 120) return;
        const p = ((r.top + r.height / 2) / vh - 0.5) * 2;
        el.style.setProperty(
          "--py",
          Math.max(-1, Math.min(1, p)).toFixed(3),
        );
      });
    };
    const req = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    parallax.current = req;
    req();
    window.addEventListener("scroll", req, { passive: true });
    window.addEventListener("resize", req);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      parallax.current = () => {};
      window.removeEventListener("scroll", req);
      window.removeEventListener("resize", req);
    };
  }, [reduce]);

  // Stagger alternate columns, or just the center in the three-column layout.
  const offset = (i) =>
    `${i % 2 === 1 ? "mt-10 lg:mt-10 " : "lg:mt-0 "}${i % 3 === 1 ? "md:mt-16" : "md:mt-0"}`;

  return (
    <section className="pt-16">
      <div className="shell px-5 pb-10 pt-12 text-center md:px-10 md:pb-14 md:pt-24">
        <p className="eyebrow">Gorakhpur</p>
        <SplitReveal
          as="h1"
          delay={80}
          className="title-xl mt-4 font-serif text-cream md:mt-5"
        >
          The jewellery collection
        </SplitReveal>
        <div className="mx-auto mt-7 w-20 hairline md:mt-8" />
      </div>

      {/* category tabs + search */}
      <div className="sticky top-16 z-30 bg-night/90 backdrop-blur-md">
        <div className="hairline opacity-60" />
        <div className="shell flex flex-col gap-3 px-5 py-3 md:flex-row md:items-center md:justify-between md:gap-10 md:px-10 md:py-3.5">
          <div
            ref={tabWrap}
            className="no-scrollbar relative -mx-[var(--gutter)] flex gap-6 overflow-x-auto px-[var(--gutter)] md:mx-0 md:gap-10 md:px-0"
            role="group"
            aria-label="Categories"
          >
            {[
              { id: "all", name: "All", count: products.length },
              ...usable,
            ].map((c) => (
              <button
                key={c.id}
                ref={(el) => {
                  tabs.current[c.id] = el;
                }}
                aria-pressed={cat === c.id}
                onClick={() => setCat(c.id)}
                className={`shrink-0 whitespace-nowrap label min-h-11 transition-colors duration-500 ${
                  cat === c.id
                    ? "text-gold-light"
                    : "text-cream/65 hover:text-cream"
                }`}
              >
                {c.name}
                <sup className="ml-1 text-xs tracking-normal text-gold-light/80">
                  {c.count}
                </sup>
              </button>
            ))}
            <span
              ref={indicator}
              className="pointer-events-none absolute bottom-0 left-0 h-px bg-gold"
              style={{ width: 0 }}
              aria-hidden="true"
            />
          </div>

          <label className="relative md:w-72">
            <span className="sr-only">Search jewellery</span>
            <svg
              viewBox="0 0 24 24"
              className="pointer-events-none absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-gold"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" strokeLinecap="round" />
            </svg>
            <input
              ref={search}
              type="search"
              value={query}
              onChange={onQuery}
              placeholder="Search by name, metal or purity"
              className="w-full border-0 border-b border-gold/30 bg-transparent py-2 pl-8 pr-2 text-[1rem] text-cream placeholder:text-cream/65 focus:border-gold focus:outline-none focus:ring-0 md:text-[0.92rem]"
            />
          </label>
        </div>
        <div className="hairline opacity-60" />
      </div>

      <div className="shell px-4 pb-28 pt-4 md:pb-36 md:pt-6">
        <p className="label mb-6 flex min-h-11 items-center gap-2 text-cream/75">
          <span role="status" className="sr-only">{shown.length} matching pieces</span>
          <span aria-hidden="true" ref={count} className="tabular-nums text-gold-light" />
          {shown.length === 1 ? "piece" : "pieces"}
          {filtered && (
            <button
              onClick={clear}
              className="ml-auto min-h-11 text-gold-light underline-offset-4 hover:underline"
            >
              Clear filters
            </button>
          )}
        </p>

        <div
          ref={grid}
          className="relative grid grid-cols-2 gap-x-3 gap-y-12 sm:gap-x-5 md:grid-cols-3 md:gap-x-8 md:gap-y-16 lg:grid-cols-4 lg:gap-y-12"
        >
          {products.map((p) => {
            const vi = shownIndex.get(p.id);
            const visible = vi !== undefined;
            return (
              <div
                key={p.id}
                className={`tile ${visible ? offset(vi) : "hidden"}`}
              >
                <ProductTile
                  index={visible ? vi : Infinity}
                  product={p}
                  categoryLabel={categoryName(categories, p.category)}
                  onOpen={(origin) => setOpen({ product: p, origin })}
                />
              </div>
            );
          })}
        </div>

        {shown.length === 0 && (
          <div className="py-20 text-center">
            <p className="font-serif text-2xl text-cream/75">
              No matching pieces.
            </p>
            <p className="body-text mt-3">Try a different name, metal or purity.</p>
            <button onClick={clear} className="btn-gold mt-8">
              Show everything
            </button>
          </div>
        )}
      </div>

      {open && (
        <Lightbox
          product={open.product}
          origin={open.origin}
          categoryLabel={categoryName(categories, open.product.category)}
          onClose={() => setOpen(null)}
        />
      )}
    </section>
  );
}
