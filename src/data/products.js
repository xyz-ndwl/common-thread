/* =========================================================
   PRODUCTS
   Edit the products here. Each product has:
   - category : "top", "bottom" or "outerwear" (the Shop tabs)
   - isNew    : true for new items (shows a "New" tag and appears in the New tab)
   - colors   : each color has its own product photo (the first is the default).
                `hex` is the swatch color; can be a gradient for two-tone pieces.
   (3D is in OUTFITS below: each outfit is one .glb of a person wearing the top and bottom.)
   - sizes    : garment measurements in cm
                (tops/outerwear: chest = flat width, length; bottoms: waist, hip, length)
   - idealEase: how much room the garment should have (cm). Used for the suggested size.
   See README.md for step-by-step instructions.
   Photo paths are inside the public/ folder (e.g. public/assets/photos/products/...).
   ========================================================= */

const photo = (name) => `assets/photos/products/${name}.webp`;
// GLB files of an outfit: <name>-women.glb (Women) and <name>-men.glb (Men)
const glb = (name) => ({ fem: `assets/models/clothes/${name}-women.glb`, masc: `assets/models/clothes/${name}-men.glb` });
// Two-tone swatch (e.g. a raglan with contrast sleeves)
const duo = (a, b) => `linear-gradient(135deg, ${a} 50%, ${b} 50%)`;

const TOP_SIZES = (chest, length) =>
  Object.fromEntries(["S", "M", "L", "XL"].map((s, i) => [s, { chest: chest + i * 3, length: length + i * 2 }]));

export const PRODUCTS = [
  /* ---------- Tops ---------- */
  {
    id: "olive-hoodie",
    name: "Heavyweight Hoodie",
    price: 2490,
    category: "top",
    colors: [
      { name: "Olive", hex: "#4f5141", photo: photo("hoodie-olive") },
      { name: "Black", hex: "#141414", photo: photo("hoodie-black") },
      { name: "Heather Grey", hex: "#8e8e8e", photo: photo("hoodie-heather-grey") },
      { name: "Burgundy", hex: "#5e1420", photo: photo("hoodie-burgundy") },
    ],
    features: ["400 gsm fleece", "Double-layer hood", "Kangaroo pocket"],
    idealEase: 30,
    sizes: {
      S: { chest: 60, length: 66 },
      M: { chest: 63, length: 69 },
      L: { chest: 66, length: 72 },
      XL: { chest: 69, length: 75 },
    },
  },
  {
    id: "football-jersey",
    name: "Football Jersey 23",
    price: 1490,
    category: "top",
    isNew: true,
    colors: [
      { name: "White", hex: "#f1f0ec", photo: photo("jersey-white") },
      { name: "Red", hex: "#a3221f", photo: photo("jersey-red") },
      { name: "Black", hex: "#141414", photo: photo("jersey-black") },
    ],
    features: ["Breathable mesh", "Oversized drop shoulder", "Printed number"],
    idealEase: 32,
    sizes: TOP_SIZES(60, 72),
  },
  {
    id: "raglan-tee",
    name: "Raglan Tee",
    price: 1190,
    category: "top",
    isNew: true,
    colors: [
      { name: "Cream / Navy", hex: duo("#ebe5d6", "#1f2a44"), photo: photo("raglan-cream-navy") },
      { name: "Beige / Brown", hex: duo("#d9c8ad", "#5a3d2b"), photo: photo("raglan-beige-brown") },
      { name: "Cream / Burgundy", hex: duo("#ebe5d6", "#5e1420"), photo: photo("raglan-cream-burgundy") },
    ],
    features: ["Contrast raglan sleeves", "Midweight cotton", "Regular fit"],
    idealEase: 14,
    sizes: TOP_SIZES(52, 70),
  },
  {
    id: "graphic-longsleeve",
    name: "Graphic Long Sleeve",
    price: 1290,
    category: "top",
    isNew: true,
    colors: [
      { name: "White", hex: "#f1f0ec", photo: photo("longsleeve-white") },
      { name: "Black", hex: "#141414", photo: photo("longsleeve-black") },
    ],
    features: ["Back graphic print", "Ribbed cuffs", "240 gsm cotton"],
    idealEase: 18,
    sizes: TOP_SIZES(54, 71),
  },
  {
    id: "boxy-tee",
    name: "Boxy Tee",
    price: 990,
    category: "top",
    colors: [
      { name: "Black", hex: "#141414", photo: photo("boxy-tee-black") },
      { name: "Forest Green", hex: "#2f3f31", photo: photo("boxy-tee-forest-green") },
      { name: "Burgundy", hex: "#5e1420", photo: photo("boxy-tee-burgundy") },
    ],
    features: ["Heavyweight jersey", "Boxy cropped fit", "Thick rib collar"],
    idealEase: 24,
    sizes: TOP_SIZES(56, 68),
  },
  {
    id: "halfzip-fleece",
    name: "Half-Zip Fleece",
    price: 2190,
    category: "top",
    colors: [
      { name: "Burgundy", hex: "#5e1420", photo: photo("halfzip-burgundy") },
      { name: "Navy", hex: "#1f2a44", photo: photo("halfzip-navy") },
    ],
    features: ["Brushed fleece", "Stand collar", "Metal zip"],
    idealEase: 26,
    sizes: TOP_SIZES(58, 68),
  },

  /* ---------- Bottoms ---------- */
  {
    id: "wide-jeans",
    name: "Wide-Leg Jeans",
    price: 2490,
    category: "bottom",
    isNew: true,
    colors: [
      { name: "Washed Black", hex: "#2b2b2d", photo: photo("jeans-washed-black") },
      { name: "Light Blue", hex: "#9fb4c8", photo: photo("jeans-light-blue") },
    ],
    features: ["Rigid 13 oz denim", "Wide straight leg", "Five pockets"],
    idealEase: 16,
    sizes: {
      S: { waist: 74, hip: 106, length: 104 },
      M: { waist: 80, hip: 112, length: 106 },
      L: { waist: 86, hip: 118, length: 108 },
      XL: { waist: 92, hip: 124, length: 110 },
    },
  },
  {
    id: "denim-jorts",
    name: "Denim Jorts",
    price: 1790,
    category: "bottom",
    isNew: true,
    shorts: true, // no "cropped above the ankle" note
    colors: [
      { name: "Washed Black", hex: "#2b2b2d", photo: photo("jorts-black") },
      { name: "Light Blue", hex: "#9fb4c8", photo: photo("jorts-light-blue") },
    ],
    features: ["Below-the-knee length", "Wide leg", "Five pockets"],
    idealEase: 16,
    sizes: {
      S: { waist: 74, hip: 106, length: 56 },
      M: { waist: 80, hip: 112, length: 58 },
      L: { waist: 86, hip: 118, length: 60 },
      XL: { waist: 92, hip: 124, length: 62 },
    },
  },
  {
    id: "black-cargo",
    name: "Cargo Pants",
    price: 2290,
    category: "bottom",
    colors: [
      { name: "Black", hex: "#141414", photo: photo("cargo-black") },
      { name: "Khaki", hex: "#b9a98a", photo: photo("cargo-khaki") },
    ],
    features: ["Side cargo pockets", "Wide leg", "Cotton twill"],
    idealEase: 14,
    sizes: {
      S: { waist: 72, hip: 104, length: 100 },
      M: { waist: 78, hip: 110, length: 103 },
      L: { waist: 84, hip: 116, length: 106 },
      XL: { waist: 90, hip: 122, length: 108 },
    },
  },
  {
    id: "baggy-sweatpants",
    name: "Baggy Sweatpants",
    price: 1690,
    category: "bottom",
    colors: [
      { name: "Light Grey", hex: "#b8b8b6", photo: photo("sweatpants-light-grey") },
      { name: "Black", hex: "#141414", photo: photo("sweatpants-black") },
    ],
    features: ["Elastic waist", "Drawcord", "Brushed fleece"],
    idealEase: 18,
    sizes: {
      S: { waist: 70, hip: 106, length: 100 },
      M: { waist: 76, hip: 112, length: 103 },
      L: { waist: 82, hip: 118, length: 106 },
      XL: { waist: 88, hip: 124, length: 108 },
    },
  },

  /* ---------- Outerwear ---------- */
  {
    id: "racing-varsity",
    name: "Racing Varsity Jacket",
    price: 3990,
    category: "outerwear",
    isNew: true,
    colors: [
      { name: "Black", hex: "#141414", photo: photo("varsity-racing-black") },
      { name: "White", hex: "#f1f0ec", photo: photo("varsity-racing-white") },
    ],
    features: ["Wool-blend body", "Embroidered patches", "Snap front"],
    idealEase: 28,
    sizes: TOP_SIZES(60, 66),
  },
];

/* ---------- Shop tabs ---------- */
export const SHOP_TABS = [
  { key: "all", label: "All" },
  { key: "new", label: "New" },
  { key: "top", label: "Tops" },
  { key: "bottom", label: "Bottoms" },
  { key: "outerwear", label: "Outerwear" },
];
export const inTab = (p, tab) => tab === "all" || (tab === "new" ? p.isNew : p.category === tab);

/* ---------- Base body ----------
   Shown in 3D before an outfit is picked. One per fit (fem = Women, masc = Men). */
export const BASE_MODELS = {
  fem: "assets/models/clothes/base-women.glb",
  masc: "assets/models/clothes/base-men.glb",
};

export const peso = (n) => "₱" + n.toLocaleString("en-PH");
export const findProduct = (id) => PRODUCTS.find((p) => p.id === id);

/* ---------- Photos ----------
   Each product photo has two sizes: <name>.webp (1000px) and <name>-500.webp (500px).
   500px is used for cards and thumbnails; 1000px for the quick view.
   The first color's photo is the default. */
const smallOf = (src) => src.replace(/\.webp$/, "-500.webp");
for (const p of PRODUCTS) {
  for (const c of p.colors) c.small = smallOf(c.photo);
  p.color = p.colors[0].name;
  p.thumbSrc = p.colors[0].small;
}
// srcset for cards: let the browser pick the size
export const srcSetOf = (c) => `${c.small} 500w, ${c.photo} 1000w`;

/* ---------- Fitting Room: outfits with 3D ----------
   Each outfit = one .glb per fit, a person wearing every piece:
     public/assets/models/clothes/<id>-women.glb and <id>-men.glb (e.g. made with Tripo3D)
   `pieces`: the products (id + color) sold with the outfit.
   `extra` : worn in 3D but not for sale (e.g. a plain tee under the jacket).
   `fits`  : which fits have a .glb ("masc" = Men, "fem" = Women). Add to this when a new file is ready. */
export const OUTFITS = [
  { id: "look-game-day", name: "Game Day", pieces: [{ id: "football-jersey", color: "Black" }, { id: "black-cargo", color: "Black" }] },
  { id: "look-off-duty", name: "Off Duty", fits: ["masc"], pieces: [{ id: "football-jersey", color: "Black" }, { id: "wide-jeans", color: "Light Blue" }] },
  { id: "look-after-dark", name: "After Dark", pieces: [{ id: "graphic-longsleeve", color: "White" }, { id: "wide-jeans", color: "Washed Black" }] },
  { id: "look-mono", name: "Mono", fits: ["masc"], pieces: [{ id: "graphic-longsleeve", color: "White" }, { id: "black-cargo", color: "Black" }] },
  { id: "look-pit-lane", name: "Pit Lane", fits: ["masc"], extra: "plain white tee", pieces: [{ id: "racing-varsity", color: "Black" }, { id: "wide-jeans", color: "Light Blue" }] },
  { id: "look-finish-line", name: "Finish Line", extra: "plain white tee", pieces: [{ id: "racing-varsity", color: "Black" }, { id: "wide-jeans", color: "Washed Black" }] },
];
for (const o of OUTFITS) {
  o.fits ??= [];
  const all = glb(o.id);
  o.model3d = Object.fromEntries(o.fits.map((f) => [f, all[f]])); // only the .glb files that exist
}
// Does the look have 3D for this fit?
export const has3d = (o, type) => !!o?.model3d[type];
export const findOutfit = (id) => OUTFITS.find((o) => o.id === id);
// First outfit with this product and color (for "Try it on" in the Shop)
export const outfitWith = (id, color) => OUTFITS.find((o) => o.pieces.some((x) => x.id === id && x.color === color)) || null;

export const thumbFor = (p, colorName) => p.colors?.find((c) => c.name === colorName)?.small || p.thumbSrc;
