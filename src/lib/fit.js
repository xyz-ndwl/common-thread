/* =========================================================
   FIT ENGINE
   Calculates the right size and how loosely a garment fits
   from body and garment measurements. All measurements are in cm.
   ========================================================= */

/* Estimated chest / waist / hips from height and weight */
export function estimate(type, height, weight) {
  const bmi = weight / (height / 100) ** 2;
  const d = bmi - 22;
  const s = height / 170;
  const base = type === "fem" ? { c: 86, w: 68, h: 95 } : { c: 92, w: 78, h: 94 };
  return {
    chest: Math.round((base.c + d * 2.3) * s),
    waist: Math.round((base.w + d * 2.9) * s),
    hips: Math.round((base.h + d * 2.1) * s),
  };
}

/* How loose the garment is: garment circumference minus body circumference */
function easeLabel(ease) {
  if (ease < 4) return { key: "tight", label: "Tight" };
  if (ease < 16) return { key: "regular", label: "Regular" };
  if (ease < 34) return { key: "relaxed", label: "Relaxed" };
  return { key: "oversized", label: "Oversized" };
}

export function easeFor(p, size, b) {
  const s = p.sizes[size];
  // tops and outerwear: at the chest; bottoms: at the hips
  return p.category === "bottom" ? s.hip - b.hips : s.chest * 2 - b.chest;
}

/* Best size for the body */
export function recommend(p, b) {
  let best = null, bestScore = Infinity;
  for (const size of Object.keys(p.sizes)) {
    const ease = easeFor(p, size, b);
    let score = Math.abs(ease - p.idealEase);
    if (ease < 4) score += 40;
    if (p.category === "bottom" && p.sizes[size].waist + 6 < b.waist) score += 40;
    if (score < bestScore) { bestScore = score; best = size; }
  }
  return best;
}

/* Fit verdict (Tight / Regular / Relaxed / Oversized) and a short explanation */
export function verdict(p, size, b) {
  const ease = easeFor(p, size, b);
  const v = easeLabel(ease);
  const s = p.sizes[size];
  let note;
  if (p.category !== "bottom") {
    note = `${Math.round(ease)} cm of room at the chest.`;
    if (v.key === "tight") note = "Snug at the chest. Try one size up.";
  } else {
    note = `${Math.round(ease)} cm of room at the hips.`;
    if (s.waist + 6 < b.waist) { v.key = "tight"; v.label = "Tight"; note = "Snug at the waist. Try one size up."; }
    else if (v.key === "tight") note = "Snug at the hips. Try one size up.";
    // pants length (not for shorts)
    const floor = b.height * 0.59 - s.length;
    if (p.shorts) note += " Hits just below the knee.";
    else if (floor < -3) note += " Runs long, hem will stack at the floor.";
    else if (floor > 9) note += " Sits cropped above the ankle.";
  }
  // Already the largest size: no "one size up"
  const sizes = Object.keys(p.sizes);
  if (size === sizes[sizes.length - 1]) note = note.replace("Try one size up.", "This is our largest size.");
  return { ...v, note, ease };
}
