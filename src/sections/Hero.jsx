import { BRAND } from "../brand.js";
import { findProduct, peso } from "../data/products.js";

const Barcode = ({ code }) => (
  <span className="sh-code" aria-hidden="true">
    <span className="barcode" />
    <small>{code}</small>
  </span>
);

const FEATURES = [
  {
    title: "Real sizes",
    text: "Size Finder",
    icon: <><path d="M3 9h18v6H3z" /><path d="M7 9v3M11 9v4M15 9v3M19 9v4" /></>,
  },
  {
    title: "Heavyweight",
    text: "400 gsm fleece",
    icon: <><path d="M4 7l8-4 8 4-8 4z" /><path d="M4 12l8 4 8-4M4 17l8 4 8-4" /></>,
  },
  {
    title: "See it in 3D",
    text: "Before you buy",
    icon: <><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" /><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5" /></>,
  },
];

const CARDS = [
  ["olive-hoodie", "CT-01", "sh-a"],
  ["black-cargo", "CT-04", "sh-b"],
  ["cream-crewneck", "CT-02", "sh-c"],
];

export default function Hero() {
  return (
    <section className="sh">
      <p className="sh-ghost" aria-hidden="true">COMMON</p>

      <div className="sh-copy">
        <p className="sh-eyebrow">New collection · {BRAND.year}</p>
        <h1>
          <span>Street</span>
          <span className="sh-grey">Basics</span>
        </h1>
        <p className="sh-rule" aria-hidden="true"><span /><i>////////</i></p>
        <p className="sh-lede">
          <b>{BRAND.tagline}</b>
          Everyday streetwear in real sizes. See every piece in 3D, then find your size before you check out.
        </p>

        <ul className="sh-features">
          {FEATURES.map((f) => (
            <li key={f.title}>
              <svg viewBox="0 0 24 24" aria-hidden="true">{f.icon}</svg>
              <b>{f.title}</b>
              <span>{f.text}</span>
            </li>
          ))}
        </ul>

        <div className="sh-cta">
          <a href="#new" className="sh-btn">Shop now <span aria-hidden="true">→</span></a>
          <a href="#fit" className="sh-link">Find your size</a>
        </div>
      </div>

      <div className="sh-collage">
        <figure className="sh-shot sh-main">
          <img src="assets/photos/models/hero.webp" alt={`${BRAND.name} model in a black tee and wide-leg pants`} fetchpriority="high" />
          <Barcode code="DROP 01 · STREET BASICS" />
        </figure>
        {CARDS.map(([id, code, cls]) => {
          const p = findProduct(id);
          return (
            <a key={id} href="#new" className={`sh-shot sh-prod ${cls}`} aria-label={`${p.name}, ${peso(p.price)}`}>
              <img src={p.cardSrc} alt="" loading="lazy" />
              <span className="sh-prod-name">{p.name}<b>{peso(p.price)}</b></span>
              <Barcode code={code} />
            </a>
          );
        })}
        <span className="sh-side" aria-hidden="true">{BRAND.name} — Drop 01 — {BRAND.year}</span>
        <span className="sh-stamp">{BRAND.year}<br />Collection <span aria-hidden="true">▸</span></span>
      </div>
    </section>
  );
}
