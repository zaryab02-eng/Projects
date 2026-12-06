// Words and options for each website. Natusz uses the defaults.
// For a new website, add a block below with its site id. Only write what is different.

// What each section is called (tab name, and the word used in buttons and messages)
export const defaultLabels = {
  products: { tab: "Products", one: "product", many: "products" },
  gallery: { tab: "Photos", one: "photo", many: "photos" },
  restorations: { tab: "Projects", one: "project", many: "projects" },
};

// Which extras the forms show
export const defaultOptions = {
  samples: true, // "Add sample products" in Settings
  featured: true, // "Show on home page" switch on products
  categoryBlurb: true, // short description on each category
  soldOut: false, // "Sold out" switch on products (only if the website shows it)
  detailSuggestions: ["Pack size", "Composition", "Form", "How to use"],
  namePlaceholder: "e.g. Hydra Moist Cream",
};

export const sitePresets = {
  shamsalam: {
    // features: "restorations" (own tab), "gallery-categories" (category on photos),
    // "product-whatsapp" (own WhatsApp number per product)
    features: ["restorations", "gallery-categories", "product-whatsapp"],
    labels: {
      products: { tab: "Accessories", one: "accessory", many: "accessories" },
      gallery: { tab: "Gallery", one: "photo", many: "photos" },
      restorations: {
        tab: "Restorations",
        one: "restoration",
        many: "restorations",
      },
    },
    options: {
      samples: false,
      featured: false,
      categoryBlurb: false,
      soldOut: true,
      detailSuggestions: ["Brand", "Size", "Material", "Colour"],
      namePlaceholder: "e.g. Leather gun bag",
    },
    // Used only until the owner saves his own list in Settings → Categories
    categories: [
      { id: "caps", name: "Caps", blurb: "", color: "#B08D57" },
      { id: "holsters", name: "Holsters", blurb: "", color: "#B08D57" },
      { id: "gun-bags", name: "Gun Bags", blurb: "", color: "#B08D57" },
      {
        id: "cleaning-kits",
        name: "Cleaning Kits",
        blurb: "",
        color: "#B08D57",
      },
      { id: "gun-oils", name: "Gun Oils", blurb: "", color: "#B08D57" },
      { id: "slings", name: "Slings", blurb: "", color: "#B08D57" },
      { id: "targets", name: "Targets", blurb: "", color: "#B08D57" },
      {
        id: "ear-protection",
        name: "Ear Protection",
        blurb: "",
        color: "#B08D57",
      },
      {
        id: "eye-protection",
        name: "Eye Protection",
        blurb: "",
        color: "#B08D57",
      },
      { id: "gloves", name: "Gloves", blurb: "", color: "#B08D57" },
      { id: "merchandise", name: "Merchandise", blurb: "", color: "#B08D57" },
    ],
  },
};
