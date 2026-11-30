import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db, siteId } from "@/lib/firebase";
import { galleryImages, galleryCategories } from "@/data/gallery";
import {
  restorationProjects,
  restorationCategories,
} from "@/data/restorations";
import { products } from "@/data/products";
import type {
  GalleryImage,
  GalleryCategory,
  RestorationProject,
  RestorationCategory,
  Product,
  ProductCategory,
} from "@/types";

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
      .then((snap) => {
        console.log(
          `[shams] ${name}: ${snap.size} items from sites/${siteId}/${name}`,
        );
        return snap.docs
          .map((d) => ({ id: d.id, ...d.data() }) as Raw)
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      })
      .catch((e) => {
        console.error(`[shams] ${name} failed:`, e);
        return [];
      });
    cache.set(name, p);
  }
  return p;
}

/**
 * Starts empty when Firebase is set up (so sample photos never flash),
 * then shows the live content. If Firebase has nothing or fails,
 * the built-in data files are used instead.
 */
function useLive<T>(
  name: string,
  fallback: T[],
  map: (r: Raw) => T | null,
): T[] {
  const [items, setItems] = useState<T[]>(db ? [] : fallback);
  useEffect(() => {
    if (!db) return;
    let alive = true;
    load(name).then((rows) => {
      if (!alive) return;
      const mapped = rows.map(map).filter((x): x is T => x !== null);
      setItems(mapped);
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name]);
  return items;
}

/* ---------- Gallery ---------- */
const toGallery = (r: Raw): GalleryImage | null =>
  r.src
    ? {
        id: r.id,
        src: r.src,
        alt: r.title || r.description || "Workshop photo",
        category: (galleryCategories.includes(r.category)
          ? r.category
          : "Workshop") as GalleryCategory,
      }
    : null;

/* ---------- Before & after ---------- */
const toRestoration = (r: Raw): RestorationProject | null =>
  r.beforeImage && r.afterImage
    ? {
        id: r.id,
        title: r.title || "Restoration project",
        category: (r.category !== "All" &&
        restorationCategories.includes(r.category)
          ? r.category
          : "Full Restoration") as RestorationCategory,
        beforeImage: r.beforeImage,
        afterImage: r.afterImage,
        description: r.description || "",
        workPerformed: Array.isArray(r.workPerformed) ? r.workPerformed : [],
      }
    : null;

/* ---------- Accessories ---------- */
// Same ids as the admin app's list for this website (sitePresets.js).
const productCategoryNames: Record<string, ProductCategory> = {
  caps: "Caps",
  holsters: "Holsters",
  "gun-bags": "Gun Bags",
  "cleaning-kits": "Cleaning Kits",
  "gun-oils": "Gun Oils",
  slings: "Slings",
  targets: "Targets",
  "ear-protection": "Ear Protection",
  "eye-protection": "Eye Protection",
  gloves: "Gloves",
  merchandise: "Merchandise",
};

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

const toProduct = (r: Raw): Product | null =>
  r.name && r.visible !== false
    ? {
        id: r.id,
        name: r.name,
        category: productCategoryNames[r.category] || "Merchandise",
        price: priceOf(r),
        image: r.image || "/logo.png",
        description: r.description || "",
      }
    : null;

export const useGallery = () => useLive("gallery", galleryImages, toGallery);
export const useRestorations = () =>
  useLive("restorations", restorationProjects, toRestoration);
export const useProducts = () => useLive("products", products, toProduct);
