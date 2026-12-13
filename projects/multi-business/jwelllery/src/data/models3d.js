// 3D jewels (decorative, not the shop's own stock). Files live in /public/models/. Keep each under about 1 MB.
//
// rot        = starting tilt [x, y, z] in radians so the piece faces the camera nicely.
// hookScale  = size of the jewel hooked on a product block (1 = normal; the necklace is a thin strand, so bigger).
// env        = optional, makes a dark-looking metal brighter (try 2.4).
//
// Where jewels appear:
//   hero ring        -> "engagement"
//   product blocks   -> pieceFor(product): necklaces get the necklace, everything else gets one of the rings

export const showpieces = [
  {
    id: "solitaire",
    name: "Solitaire Ring",
    kind: "Ring",
    file: "/models/solitaire.glb",
    rot: [0.7, 0, 0],
  },
  {
    id: "royal",
    name: "Royal Diamond Ring",
    kind: "Ring",
    file: "/models/royal-ring.glb",
    rot: [0.55, 0.5, 0.12],
  },
  {
    id: "engagement",
    name: "Engagement Ring",
    kind: "Ring",
    file: "/models/engagement.glb",
    rot: [0.92, 0.52, -0.26],
  },
  {
    id: "floral",
    name: "Floral Ring",
    kind: "Ring",
    file: "/models/floral-ring.glb",
    rot: [0.9, 0, 0],
    env: 2.4,
  },
  {
    id: "necklace",
    name: "Diamond Drop Necklace",
    kind: "Necklace",
    file: "/models/necklace.glb",
    rot: [0, 0, 0.6],
    hookScale: 1.9,
  },
];

export const byId = Object.fromEntries(showpieces.map((p) => [p.id, p]));

const RINGS = ["engagement", "royal", "solitaire", "floral"];

// which jewel hooks onto which product (stable: the same product always gets the same jewel)
export function pieceFor(product) {
  if (product.category === "necklaces") return "necklace";
  let h = 0;
  for (const c of String(product.id)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return RINGS[h % RINGS.length];
}

// a stable number 0..1 per product (decides which side its jewel flies in from)
export function seedOf(id) {
  let h = 2166136261;
  for (const c of String(id)) {
    h ^= c.charCodeAt(0);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return (h % 1000) / 1000;
}
