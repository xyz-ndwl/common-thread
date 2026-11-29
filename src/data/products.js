export const PRODUCTS = [
  {
    id: "olive-hoodie",
    name: "Heavyweight Hoodie",
    price: 2490,
    category: "top",
    color: "Olive",
    swatches: ["#4f5141", "#141414", "#e9e4d9"],
    cutout: "assets/photos/fit/olive-hoodie.webp",
    features: ["400 gsm fleece", "Double-layer hood", "Kangaroo pocket"],
    idealEase: 30,
    sizes: {
      S: { chest: 60, length: 66 },
      M: { chest: 63, length: 69 },
      L: { chest: 66, length: 72 },
      XL: { chest: 69, length: 75 },
    },
    fit: { bodyFrac: 0.52, topFrac: 0.21, lenFrac: 0.79 },
  },
  {
    id: "black-cargo",
    name: "Cargo Pants",
    price: 2290,
    category: "bottom",
    color: "Black",
    swatches: ["#141414", "#d8d2c4"],
    cutout: "assets/photos/fit/black-cargo.webp",
    features: ["Side cargo pockets", "Wide leg", "Cotton twill"],
    idealEase: 14,
    sizes: {
      S: { waist: 72, hip: 104, length: 100 },
      M: { waist: 78, hip: 110, length: 103 },
      L: { waist: 84, hip: 116, length: 106 },
      XL: { waist: 90, hip: 122, length: 108 },
    },
    fit: { bodyFrac: 0.74, topFrac: 0.0, lenFrac: 1 },
  },
  {
    id: "cream-crewneck",
    name: "Crewneck Sweatshirt",
    price: 1890,
    category: "top",
    color: "Cream",
    swatches: ["#ebe6dc", "#2b2b2b"],
    cutout: "assets/photos/fit/cream-crewneck.webp",
    features: ["Brushed fleece", "Ribbed cuffs", "Relaxed fit"],
    idealEase: 26,
    sizes: {
      S: { chest: 57, length: 68 },
      M: { chest: 60, length: 71 },
      L: { chest: 63, length: 74 },
      XL: { chest: 66, length: 76 },
    },
    fit: { bodyFrac: 0.56, topFrac: 0.05, lenFrac: 0.93 },
  },
  {
    id: "black-cap",
    name: "Baseball Cap",
    price: 690,
    category: "head",
    color: "Black",
    swatches: ["#141414", "#cdb89a"],
    cutout: "assets/photos/fit/black-cap.webp",
    features: ["Cotton twill", "Curved brim", "Adjustable strap"],
    sizes: { "One size": {} },
    fit: { bodyFrac: 0.6, topFrac: 0.1, lenFrac: 1, aspect: 292 / 484, centerX: 0.62 },
  },
  {
    id: "black-crossbody",
    name: "Shoulder Bag",
    price: 1490,
    category: "accessory",
    color: "Black",
    swatches: ["#141414"],
    cutout: "assets/photos/fit/black-crossbody.webp",
    features: ["Nylon", "Front zip pocket", "Wide strap"],
    sizes: { "One size": {} },
  },
];

export const NEW_IDS = ["olive-hoodie", "black-cargo", "cream-crewneck", "black-cap", "black-crossbody"];

export const FIT_MODELS = [
  {
    id: "paolo", name: "Paolo", type: "masc",
    height: 172, weight: 60, chest: 88, waist: 74, hips: 90,
    photo: "assets/photos/models/look-3.webp", focus: "center 30%",
  },
  {
    id: "marco", name: "Marco", type: "masc",
    height: 178, weight: 70, chest: 96, waist: 80, hips: 96,
    photo: "assets/photos/models/look-1.webp", focus: "center 30%",
  },
  {
    id: "kenji", name: "Kenji", type: "masc",
    height: 183, weight: 82, chest: 104, waist: 88, hips: 102,
    photo: "assets/photos/models/hero.webp", focus: "70% 40%", cover: true,
  },
  {
    id: "andrea", name: "Andrea", type: "fem",
    height: 166, weight: 50, chest: 80, waist: 62, hips: 88,
    photo: "assets/photos/models/look-2.webp", focus: "center 25%",
  },
  {
    id: "bea", name: "Bea", type: "fem",
    height: 160, weight: 58, chest: 88, waist: 70, hips: 98,
    photo: "assets/photos/models/look-4.webp", focus: "center 25%",
  },
];

export const peso = (n) => "₱" + n.toLocaleString("en-PH");
export const findProduct = (id) => PRODUCTS.find((p) => p.id === id);

for (const p of PRODUCTS) {
  if (p.cutout) {
    p.isCutout = true;
    p.cardSrc = p.thumbSrc = p.cutout;
    p.fitSrc = p.fit ? p.cutout : null;
  } else {
    p.hasPhoto = !!p.photo;
    p.cardSrc = p.photo || p.image;
    p.thumbSrc = p.image;
    p.fitSrc = null;
  }
}
