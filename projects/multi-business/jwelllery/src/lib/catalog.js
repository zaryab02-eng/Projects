import { categories as defaultCategories, products as defaultProducts } from "../data/products";

// Single place that supplies the collection to the pages.
// Later this can read from Firebase (admin app) with the same shape.
export function getCatalog() {
  return { categories: defaultCategories, products: defaultProducts };
}

export const categoryName = (categories, id) =>
  categories.find((c) => c.id === id)?.name ?? "Others";

// "Gold · 22K · 38 g"
export const metaLine = (p) =>
  [p.metal && p.metal[0].toUpperCase() + p.metal.slice(1), p.purity, p.weight].filter(Boolean).join(" · ");

export const isSampleImage = (src) => src?.startsWith?.("/products/samples/") ?? false;
