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

function easeLabel(ease) {
  if (ease < 4) return { key: "tight", label: "Tight" };
  if (ease < 16) return { key: "regular", label: "Regular" };
  if (ease < 34) return { key: "relaxed", label: "Relaxed" };
  return { key: "oversized", label: "Oversized" };
}

export function easeFor(p, size, b) {
  const s = p.sizes[size];
  if (p.category === "top") return s.chest * 2 - b.chest;
  if (p.category === "bottom") return s.hip - b.hips;
  return 0;
}

export function recommend(p, b) {
  if (p.category === "head") return Object.keys(p.sizes)[0];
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

export function verdict(p, size, b) {
  if (p.category === "head") return { key: "regular", label: "Adjustable", note: "Fits all, strap adjusts at the back." };
  const ease = easeFor(p, size, b);
  const v = easeLabel(ease);
  const s = p.sizes[size];
  let note;
  if (p.category === "top") {
    note = `${Math.round(ease)} cm of room at the chest.`;
    if (v.key === "tight") note = "Snug at the chest. Try one size up.";
  } else {
    note = `${Math.round(ease)} cm of room at the hips.`;
    if (s.waist + 6 < b.waist) { v.key = "tight"; v.label = "Tight"; note = "Snug at the waist. Try one size up."; }
    else if (v.key === "tight") note = "Snug at the hips. Try one size up.";
    const floor = b.height * 0.59 - s.length;
    if (floor < -3) note += " Runs long, hem will stack at the floor.";
    else if (floor > 9) note += " Sits cropped above the ankle.";
  }
  return { ...v, note, ease };
}
