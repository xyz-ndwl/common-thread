export const PRODUCTS = [
  {
    id: "olive-hoodie",
    name: "Heavyweight Hoodie",
    price: 2490,
    category: "top",
    color: "Olive",
    colors: [
      { name: "Olive", hex: "#4f5141", photo: "assets/photos/products/hoodie-olive.webp" },
      { name: "Black", hex: "#141414", photo: "assets/photos/products/hoodie-black.webp" },
      { name: "Heather Grey", hex: "#8e8e8e", photo: "assets/photos/products/hoodie-heather-grey.webp" },
      { name: "Burgundy", hex: "#5e1420", photo: "assets/photos/products/hoodie-burgundy.webp" },
    ],
    cutout: "assets/photos/fit/olive-hoodie.webp",
    model3d: { fem: "assets/models/clothes/olive-hoodie-women.glb", masc: "assets/models/clothes/olive-hoodie-men.glb" },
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
    id: "black-cargo",
    name: "Cargo Pants",
    price: 2290,
    category: "bottom",
    color: "Black",
    swatches: ["#141414", "#d8d2c4"],
    cutout: "assets/photos/fit/black-cargo.webp",
    model3d: { fem: "assets/models/clothes/black-cargo-women.glb", masc: "assets/models/clothes/black-cargo-men.glb" },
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
    id: "cream-crewneck",
    name: "Crewneck Sweatshirt",
    price: 1890,
    category: "top",
    color: "Cream",
    swatches: ["#ebe6dc", "#2b2b2b"],
    cutout: "assets/photos/fit/cream-crewneck.webp",
    model3d: { fem: "assets/models/clothes/cream-crewneck-women.glb", masc: "assets/models/clothes/cream-crewneck-men.glb" },
    features: ["Brushed fleece", "Ribbed cuffs", "Relaxed fit"],
    idealEase: 26,
    sizes: {
      S: { chest: 57, length: 68 },
      M: { chest: 60, length: 71 },
      L: { chest: 63, length: 74 },
      XL: { chest: 66, length: 76 },
    },
  },
];

export const NEW_IDS = ["olive-hoodie", "black-cargo", "cream-crewneck"];

export const BASE_MODELS = {
  fem: "assets/models/clothes/base-women.glb",
  masc: "assets/models/clothes/base-men.glb",
};

export const peso = (n) => "₱" + n.toLocaleString("en-PH");
export const findProduct = (id) => PRODUCTS.find((p) => p.id === id);

for (const p of PRODUCTS) {
  if (p.colors?.length) {
    p.hasPhoto = true;
    p.cardSrc = p.colors[0].photo;
    p.thumbSrc = p.cutout || p.colors[0].photo;
  } else if (p.cutout) {
    p.isCutout = true;
    p.cardSrc = p.thumbSrc = p.cutout;
  } else {
    p.hasPhoto = !!p.photo;
    p.cardSrc = p.photo || p.image;
    p.thumbSrc = p.image;
  }
}

export const photoFor = (p, colorName) => p.colors?.find((c) => c.name === colorName)?.photo || p.cardSrc;
