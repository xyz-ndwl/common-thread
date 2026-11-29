import { BRAND } from "../brand.js";

export default function Hero() {
  return (
    <section className="hero">
      <div className="hero-copy">
        <p className="eyebrow">New Collection · {BRAND.year}</p>
        <h1>
          Pass the<br />
          fit check<br />
          before<br />
          checkout.
        </h1>
        <p className="lede">
          Streetwear basics in real sizes. Run a fit check on a 3D body shaped like yours, so your size is
          right before it ships.
        </p>
        <div className="hero-cta">
          <a href="#new" className="btn btn-solid">Shop now</a>
          <a href="#fit" className="btn btn-link">Run your fit check <span>→</span></a>
        </div>
      </div>

      <div className="hero-figure">
        <div className="slot hero-photo">
          <img src="assets/photos/models/hero.webp" alt={`${BRAND.name} streetwear model`} width="1675" height="939" fetchpriority="high" />
        </div>
      </div>

      <span className="hero-side">Collection {BRAND.year}</span>

      <div className="hero-bottom-left">
        FIT: CHECKED.<br />
        CONFIDENCE: INCLUDED.
      </div>
    </section>
  );
}
