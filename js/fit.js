const Fit = (() => {
  const K = 3.5;
  const VB = { w: 420, h: 760, floor: 736, cx: 210 };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  function estimate(type, height, weight) {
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

  function geometry(b) {
    const H = b.height * K;
    const top = VB.floor - H;
    const y = (f) => top + f * H;
    const bmi = b.weight / (b.height / 100) ** 2;
    const limb = clamp(bmi / 22, 0.75, 1.8);
    const g = {
      H, top, y, bmi,
      shoulderHalf: b.chest * (b.type === "fem" ? 0.205 : 0.225) * K,
      chestHalf: b.chest * 0.165 * K,
      waistHalf: b.waist * 0.17 * K,
      hipHalf: b.hips * 0.178 * K,
      neckHalf: 5.4 * K * limb ** 0.3,
      kneeHalf: 5.2 * K * limb ** 0.6,
      calfHalf: 5.5 * K * limb ** 0.6,
      ankleHalf: 3.5 * K * limb ** 0.3,
      armU: 4.6 * K * limb ** 0.7,
      armL: 3.7 * K * limb ** 0.6,
      wrist: 2.8 * K * limb ** 0.25,
      headRy: 0.066 * H,
    };
    g.headRx = g.headRy * 0.76;
    return g;
  }

  function smooth(pts, t = 0.5) {
    const n = pts.length;
    let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      const c1 = [p1[0] + ((p2[0] - p0[0]) * t) / 3, p1[1] + ((p2[1] - p0[1]) * t) / 3];
      const c2 = [p2[0] - ((p3[0] - p1[0]) * t) / 3, p2[1] - ((p3[1] - p1[1]) * t) / 3];
      d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
    }
    return d + "Z";
  }

  function bodyPaths(g) {
    const y = g.y, cx = VB.cx;
    const lk = g.hipHalf * 0.56, lc = g.hipHalf * 0.6, la = g.hipHalf * 0.62;
    const R = [
      [g.neckHalf, y(0.15)],
      [g.neckHalf + (g.shoulderHalf - g.neckHalf) * 0.5, y(0.168)],
      [g.shoulderHalf, y(0.196)],
      [g.chestHalf + 3, y(0.25)],
      [g.chestHalf, y(0.29)],
      [g.waistHalf, y(0.39)],
      [g.hipHalf, y(0.5)],
      [g.hipHalf * 0.98, y(0.55)],
      [lk + g.kneeHalf, y(0.72)],
      [lc + g.calfHalf, y(0.79)],
      [la + g.ankleHalf, y(0.945)],
      [la + g.ankleHalf + 7, y(0.988)],
      [la + g.ankleHalf + 4, y(1)],
      [la - g.ankleHalf, y(1)],
      [la - g.ankleHalf, y(0.945)],
      [Math.max(2, lc - g.calfHalf * 0.9), y(0.79)],
      [Math.max(2, lk - g.kneeHalf), y(0.72)],
      [2, y(0.535)],
    ];
    const full = R.map(([x, yy]) => [cx + x, yy]).concat(R.slice().reverse().map(([x, yy]) => [cx - x, yy]));

    const arm = (side) => {
      const a = (11 * Math.PI) / 180;
      const d = [Math.sin(a) * side, Math.cos(a)];
      const n = [Math.cos(a) * side, -Math.sin(a)];
      const S = [cx + side * (g.shoulderHalf - g.armU * 0.85), y(0.2)];
      const at = (len, half, sgn) => [S[0] + d[0] * len + n[0] * half * sgn, S[1] + d[1] * len + n[1] * half * sgn];
      const H = g.H;
      return smooth([
        at(-g.armU * 0.7, 0, 1),
        at(0, g.armU, 1),
        at(0.1 * H, g.armU * 0.95, 1),
        at(0.185 * H, g.armL, 1),
        at(0.26 * H, g.armL * 0.95, 1),
        at(0.335 * H, g.wrist, 1),
        at(0.38 * H, g.wrist * 1.35, 1),
        at(0.43 * H, 0, 1),
        at(0.38 * H, g.wrist * 1.2, -1),
        at(0.335 * H, g.wrist, -1),
        at(0.26 * H, g.armL * 0.9, -1),
        at(0.185 * H, g.armL, -1),
        at(0.1 * H, g.armU * 0.9, -1),
        at(0, g.armU * 0.8, -1),
      ]);
    };
    return { torso: smooth(full), armL: arm(-1), armR: arm(1) };
  }

  function easeLabel(ease) {
    if (ease < 4) return { key: "tight", label: "Tight" };
    if (ease < 16) return { key: "regular", label: "Regular" };
    if (ease < 34) return { key: "relaxed", label: "Relaxed" };
    return { key: "oversized", label: "Oversized" };
  }

  function easeFor(p, size, b) {
    const s = p.sizes[size];
    if (p.category === "top") return s.chest * 2 - b.chest;
    if (p.category === "bottom") return s.hip - b.hips;
    return 0;
  }

  function recommend(p, b) {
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

  function verdict(p, size, b) {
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

  function placement(p, size, g, b) {
    const f = p.fit, cx = VB.cx;
    if (p.category === "head") {
      const w = (g.headRx * 2 * 1.12) / f.bodyFrac;
      const h = w * (f.aspect || 200 / 300);
      return { x: cx - (f.centerX ?? 0.5) * w, y: g.y(0) - g.headRy * 0.1 - f.topFrac * h, w, h, keep: true };
    }
    const s = p.sizes[size];
    const ease = easeFor(p, size, b);
    if (p.category === "top") {
      const ratio = (s.chest * 2) / b.chest;
      const half = g.chestHalf * Math.max(1.03, 1 + (ratio - 1) * 0.55);
      const w = (half * 2) / f.bodyFrac;
      const h = (s.length * K) / f.lenFrac;
      return { x: cx - w / 2, y: g.y(0.165) - f.topFrac * h, w, h, ease };
    }
    const ratio = s.hip / b.hips;
    const half = g.hipHalf * Math.max(1.03, 1 + (ratio - 1) * 0.6);
    const w = (half * 2) / f.bodyFrac;
    const h = (s.length * K) / f.lenFrac;
    return { x: cx - w / 2, y: g.y(0.41) - f.topFrac * h, w, h, ease };
  }

  function render(b, outfit = [], opts = {}) {
    const g = geometry(b);
    const p = bodyPaths(g);
    const cx = VB.cx;
    const uid = opts.uid || "m";
    const order = { bottom: 0, top: 1, head: 2 };
    const layer = ({ product, size }) => {
      const r = placement(product, size, g, b);
      return `<image href="${product.fitSrc}" x="${r.x.toFixed(1)}" y="${r.y.toFixed(1)}" width="${r.w.toFixed(1)}" height="${r.h.toFixed(1)}" preserveAspectRatio="${r.keep ? "xMidYMid meet" : "none"}"/>`;
    };
    const worn = outfit.slice().sort((a, z) => order[a.product.category] - order[z.product.category]);
    const head = `<ellipse cx="${cx}" cy="${g.y(0.066).toFixed(1)}" rx="${g.headRx.toFixed(1)}" ry="${g.headRy.toFixed(1)}" fill="url(#${uid}-skin)"/>`;
    const layers =
      worn.filter((i) => i.product.category !== "head").map(layer).join("") +
      head +
      worn.filter((i) => i.product.category === "head").map(layer).join("");
    const ruler = opts.ruler
      ? `<g class="ruler"><line x1="34" y1="${g.top.toFixed(1)}" x2="34" y2="${VB.floor}"/><line x1="28" y1="${g.top.toFixed(1)}" x2="52" y2="${g.top.toFixed(1)}"/><line x1="28" y1="${VB.floor}" x2="52" y2="${VB.floor}"/><text x="26" y="${((g.top + VB.floor) / 2).toFixed(1)}" transform="rotate(-90 26 ${((g.top + VB.floor) / 2).toFixed(1)})" text-anchor="middle">${b.height} CM</text></g>`
      : "";
    return `<svg viewBox="0 0 ${VB.w} ${VB.h}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Mannequin, ${b.height} cm, ${b.weight} kg">
<defs><clipPath id="${uid}-floor-clip"><rect x="0" y="0" width="${VB.w}" height="${VB.floor + 3}"/></clipPath><linearGradient id="${uid}-skin" x1="0" x2="1"><stop offset="0" stop-color="#cfccc5"/><stop offset=".5" stop-color="#e2dfd8"/><stop offset="1" stop-color="#c6c3bb"/></linearGradient></defs>
<ellipse cx="${cx}" cy="${VB.floor + 4}" rx="${(g.hipHalf * 1.5).toFixed(1)}" ry="9" fill="#000" opacity=".1"/>
${ruler}
<g fill="url(#${uid}-skin)">
<path d="${p.armL}"/><path d="${p.armR}"/>
<rect x="${(cx - g.neckHalf).toFixed(1)}" y="${g.y(0.105).toFixed(1)}" width="${(g.neckHalf * 2).toFixed(1)}" height="${(g.y(0.17) - g.y(0.105)).toFixed(1)}"/>
<path d="${p.torso}"/>
<ellipse cx="${cx}" cy="${g.y(0.066).toFixed(1)}" rx="${g.headRx.toFixed(1)}" ry="${g.headRy.toFixed(1)}"/>
</g>
<g clip-path="url(#${uid}-floor-clip)">${layers}</g>
</svg>`;
  }

  return { estimate, geometry, render, recommend, verdict, easeFor, K };
})();
