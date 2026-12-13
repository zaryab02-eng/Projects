// Sample illustrations live under /products/samples/. Use /products/ for real photos.
// Replace sample details with verified product information before publishing inventory.
// Photos: put files in /public/products/ and list them in `images`, e.g.
//   images: ["/products/r1-a.jpg", "/products/r1-b.jpg"]
// First image = cover. More images = the visitor can swipe through them.
// No images? An elegant placeholder is shown.
//
// featured: true  -> shown on the Home page in "Signature pieces" (use 3 or 4). `story` is the sentence shown beside it.
// metal: "gold" | "silver"      purity: "22K", "18K", "925" ...      weight: "4.2 g" (text, shown as written)

export const categories = [
  { id: "rings", name: "Rings" },
  { id: "earrings", name: "Earrings" },
  { id: "necklaces", name: "Necklaces" },
  { id: "bangles", name: "Bangles" },
  { id: "silver", name: "Silver" },
];

export const products = [
  {
    id: "n1", name: "Temple Haar", category: "necklaces", metal: "gold", purity: "22K", weight: "38 g",
    description: "A long traditional haar with temple-style motifs.",
    featured: true,
    story: "Inspired by temple architecture, this long haar is made for weddings and festival evenings, and for being handed down.",
    images: ["/products/samples/temple-haar.webp"],
  },
  {
    id: "r1", name: "Solitaire Band", category: "rings", metal: "gold", purity: "18K", weight: "4.2 g",
    description: "A slim band with a single raised setting.",
    featured: true,
    story: "Quiet, slim and made to be worn every day. A ring that suits an engagement as well as an ordinary Tuesday.",
    images: ["/products/samples/solitaire-band.webp"],
  },
  {
    id: "e1", name: "Jhumka Classic", category: "earrings", metal: "gold", purity: "22K", weight: "9 g",
    description: "Dome jhumkas with fine beaded edges.",
    featured: true,
    story: "The jhumka, as it should be: a full dome, a delicate swing and a finish that catches the light when you turn.",
    images: ["/products/samples/jhumka-classic.webp"],
  },
  {
    id: "b1", name: "Kada Heritage", category: "bangles", metal: "gold", purity: "22K", weight: "24 g",
    description: "A broad kada with a hand-finished pattern.",
    featured: true,
    story: "A broad kada with a weight you can feel, worn alone or stacked, for the person who likes her jewellery to be noticed.",
    images: ["/products/samples/kada-heritage.webp"],
  },
  { id: "s1", name: "Silver Payal", category: "silver", metal: "silver", purity: "925", weight: "42 g",
    description: "Pair of anklets with small bells.", images: ["/products/samples/silver-payal.webp"] },
  { id: "r2", name: "Floral Cocktail Ring", category: "rings", metal: "gold", purity: "18K", weight: "6.8 g",
    description: "An open floral design for special occasions.", images: ["/products/samples/floral-cocktail-ring.webp"] },
  { id: "e2", name: "Chandbali Drops", category: "earrings", metal: "gold", purity: "22K", weight: "11 g",
    description: "Crescent-shaped chandbalis with fine drops.", images: ["/products/samples/chandbali-drops.webp"] },
  { id: "n2", name: "Rani Set", category: "necklaces", metal: "gold", purity: "22K", weight: "52 g",
    description: "Necklace with matching earrings.", images: ["/products/samples/rani-set.webp"] },
  { id: "b2", name: "Slim Stack Bangles", category: "bangles", metal: "gold", purity: "22K", weight: "16 g",
    description: "Set of four slim bangles.", images: ["/products/samples/slim-stack-bangles.webp"] },
  { id: "s2", name: "Silver Pooja Thali", category: "silver", metal: "silver", purity: "925", weight: "180 g",
    description: "A pooja thali with engraved border.", images: ["/products/samples/silver-pooja-thali.webp"] },
  { id: "r3", name: "Signet Ring", category: "rings", metal: "gold", purity: "22K", weight: "7.5 g",
    description: "A flat-top ring for engraving initials.", images: ["/products/samples/signet-ring.webp"] },
  { id: "e3", name: "Everyday Studs", category: "earrings", metal: "gold", purity: "18K", weight: "2 g",
    description: "Small studs for everyday wear.", images: ["/products/samples/everyday-studs.webp"] },
];
