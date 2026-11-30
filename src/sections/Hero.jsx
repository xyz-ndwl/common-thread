/* =========================================================
   HERO — full-bleed photo background,
   with a large condensed headline on the left (over the bright part of the photo).
   On phones: full-screen photo with white text at the bottom.
   ========================================================= */
import { BRAND } from "../brand.js";
import { useFit } from "../context/FitContext.jsx";
import { RulerIcon } from "../components/Icons.jsx";

const FEATURES = [
  {
    title: "Real sizes",
    text: "Fitting room",
    icon: <><path d="M3 9h18v6H3z" /><path d="M7 9v3M11 9v4M15 9v3M19 9v4" /></>,
  },
  {
    title: "Heavyweight",
    text: "Built to last",
    icon: <><path d="M4 7l8-4 8 4-8 4z" /><path d="M4 12l8 4 8-4M4 17l8 4 8-4" /></>,
  },
  {
    title: "See it in 3D",
    text: "Before you buy",
    icon: <><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" /><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5" /></>,
  },
];

export default function Hero() {
  const { measures, openSize } = useFit();
  return (
    <section className="sh">
      <img className="sh-bg" src="assets/photos/models/hero.webp" alt={`${BRAND.name} model in a black tee and wide-leg pants`} width="1675" height="939" fetchpriority="high" />

      <div className="sh-copy">
        <p className="sh-eyebrow">New collection · {BRAND.year}</p>
        <h1>
          <span>Street</span>
          <span className="sh-grey">Basics</span>
        </h1>
        <p className="sh-rule" aria-hidden="true"><span /><i>////////</i></p>
        <p className="sh-lede">
          <b>{BRAND.tagline}</b>
          <span className="sh-lede-more">Everyday streetwear in real sizes. See every piece in 3D, then find your size before you check out.</span>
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
          <a href="#shop" className="sh-btn">Shop now <span aria-hidden="true">→</span></a>
          {/* Goes to the size form above The Shop (followed by the products) */}
          <button type="button" className={`sh-size${measures ? " is-set" : ""}`} onClick={() => openSize()}>
            <span className="sh-size-icon" aria-hidden="true">
              <RulerIcon />
            </span>
            <span className="sh-size-text">
              <small>{measures ? "Your size" : "Not sure of your size?"}</small>
              <b>{measures ? `${measures.height} cm · ${measures.weight} kg` : "Find your size"}</b>
            </span>
          </button>
        </div>
      </div>

      <span className="sh-side" aria-hidden="true">{BRAND.name} — Drop 01 — {BRAND.year}</span>
      <span className="sh-code-tag" aria-hidden="true">
        <span className="barcode" />
        <small>Drop 01 · Street basics</small>
      </span>
    </section>
  );
}
