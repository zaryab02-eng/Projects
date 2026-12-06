import { useEffect, useState } from "react";
import { collection, doc, getDoc, getDocs } from "firebase/firestore";
import { db, siteId } from "@/lib/firebase";
import { galleryImages } from "@/data/gallery";
import { restorationProjects } from "@/data/restorations";
import { products } from "@/data/products";
import type { GalleryImage, RestorationProject, Product } from "@/types";
import { normalizeNumber } from "@/lib/productWhatsapp";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Raw = { id: string; [key: string]: any };

// One fetch per collection per page load, shared by every component.
const cache = new Map<string, Promise<Raw[]>>();

function load(name: string): Promise<Raw[]> {
  if (!db) {
    console.warn("[shams] Firebase is not configured. siteId:", siteId);
    return Promise.resolve([]);
  }
  let p = cache.get(name);
  if (!p) {
    p = getDocs(collection(db, "sites", siteId, name))
      .then((snap) =>
        snap.docs
          .map((d) => ({ id: d.id, ...d.data() }) as Raw)
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
      )
      .catch((e) => {
        console.error(`[shams] ${name} failed:`, e);
        return [];
      });
    cache.set(name, p);
  }
  return p;
}

// Category names from the site document, read once.
// `map` = id -> name, `list` = names in the order set in the admin app.
interface SiteCategories {
  map: Record<string, string>;
  list: string[];
}
let siteCategoriesPromise: Promise<SiteCategories> | null = null;
function loadSiteCategories(): Promise<SiteCategories> {
  if (!db) return Promise.resolve({ map: {}, list: [] });
  if (!siteCategoriesPromise) {
    siteCategoriesPromise = getDoc(doc(db, "sites", siteId))
      .then((snap) => {
        const raw = snap.data()?.categories;
        const items: { id?: string; name?: string }[] = Array.isArray(raw)
          ? raw
          : [];
        const map: Record<string, string> = {};
        const list: string[] = [];
        items.forEach((c) => {
          if (c.name) {
            list.push(c.name);
            if (c.id) map[c.id] = c.name;
          }
        });
        return { map, list };
      })
      .catch((e) => {
        console.error("[shams] site categories failed:", e);
        return { map: {}, list: [] };
      });
  }
  return siteCategoriesPromise;
}

interface Live<T> {
  items: T[];
  loading: boolean;
}

/**
 * Starts empty while loading (so sample data never flashes) and then shows
 * the live content. The built-in data files are used only when Firebase
 * is not configured at all.
 */
function useLive<T>(
  name: string,
  fallback: T[],
  map: (r: Raw) => T | null,
): Live<T> {
  const [state, setState] = useState<Live<T>>({
    items: db ? [] : fallback,
    loading: Boolean(db),
  });
  useEffect(() => {
    if (!db) return;
    let alive = true;
    load(name).then((rows) => {
      if (!alive) return;
      setState({
        items: rows.map(map).filter((x): x is T => x !== null),
        loading: false,
      });
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name]);
  return state;
}

const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");

// All photos of an item. Old items only have one main photo.
const photosOf = (r: Raw, main: string): string[] => {
  const list: string[] = Array.isArray(r.images)
    ? r.images.filter((u: unknown) => typeof u === "string" && u)
    : [];
  return list.length ? list : main ? [main] : [];
};

/* ---------- Gallery ---------- */
const toGallery = (r: Raw): GalleryImage | null =>
  r.src
    ? {
        id: r.id,
        src: r.src,
        alt: r.title || r.description || "Workshop photo",
        category: text(r.category),
        images: photosOf(r, r.src),
      }
    : null;

/* ---------- Before & after ---------- */
const toRestoration = (r: Raw): RestorationProject | null =>
  r.beforeImage && r.afterImage
    ? {
        id: r.id,
        title: r.title || "Restoration project",
        category: text(r.category),
        beforeImage: r.beforeImage,
        afterImage: r.afterImage,
        description: r.description || "",
        workPerformed: Array.isArray(r.workPerformed) ? r.workPerformed : [],
      }
    : null;

/* ---------- Products ---------- */
const prettify = (id: string) =>
  id.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

// The admin app saves the price as a detail named "Price".
function priceOf(r: Raw): number {
  const details: { label?: string; value?: string }[] = Array.isArray(r.details)
    ? r.details
    : [];
  const d = details.find((x) =>
    /^(price|mrp|cost|rate)$/i.test((x.label || "").trim()),
  );
  const n = parseFloat(String(d?.value ?? "").replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) ? n : 0;
}

const toProduct = (r: Raw, names: Record<string, string>): Product | null =>
  r.name && r.visible !== false
    ? {
        id: r.id,
        name: r.name,
        category: r.category
          ? names[r.category] || prettify(String(r.category))
          : "",
        price: priceOf(r),
        image: photosOf(r, r.image)[0] || "/logo.png",
        images: photosOf(r, r.image),
        description: r.description || "",
        whatsapp: normalizeNumber(r.whatsapp),
        soldOut: r.soldOut === true,
        details: (Array.isArray(r.details) ? r.details : [])
          .filter(
            (d: any) =>
              d?.label &&
              d?.value &&
              !/^(price|mrp|cost|rate)$/i.test(String(d.label).trim()),
          )
          .map((d: any) => ({
            label: String(d.label),
            value: String(d.value),
          })),
      }
    : null;

export const useGallery = () => useLive("gallery", galleryImages, toGallery);
export const useRestorations = () =>
  useLive("restorations", restorationProjects, toRestoration);

interface LiveProducts extends Live<Product> {
  /** Category names from the admin app (Settings → Categories). */
  siteCategories: string[];
}

export function useProducts(): LiveProducts {
  const [state, setState] = useState<LiveProducts>({
    items: db ? [] : products,
    loading: Boolean(db),
    siteCategories: [],
  });
  useEffect(() => {
    if (!db) return;
    let alive = true;
    Promise.all([load("products"), loadSiteCategories()]).then(
      ([rows, cats]) => {
        if (!alive) return;
        setState({
          items: rows
            .map((r) => toProduct(r, cats.map))
            .filter((x): x is Product => x !== null),
          loading: false,
          siteCategories: cats.list,
        });
      },
    );
    return () => {
      alive = false;
    };
  }, []);
  return state;
}
