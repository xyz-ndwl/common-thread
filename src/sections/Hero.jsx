import { BRAND } from "../brand.js";

export default function Hero() {
  return (
    <section className="hero">
      <div className="hero-copy">
        <p className="eyebrow">New Collection · {BRAND.year}</p>
        <h1>
          Basics<br />
          we all<br />
          have in<br />
          common.
        </h1>
        <p className="lede">
          Everyday pieces in real sizes. See every piece in 3D, then type your height and weight to find your
          size before you check out.
        </p>
        <div className="hero-cta">
          <a href="#new" className="btn btn-solid">Shop now</a>
          <a href="#fit" className="btn btn-link">Find your size <span>→</span></a>
        </div>
      </div>

      <div className="hero-figure">
        <div className="slot hero-photo">
          <img src="assets/photos/models/hero.webp" alt={`${BRAND.name} model in everyday basics`} width="1675" height="939" fetchpriority="high" />
        </div>
      </div>

      <span className="hero-side">Collection {BRAND.year}</span>

      <div className="hero-bottom-left">
        MADE FOR EVERYONE.<br />
        SIZED FOR YOU.
      </div>
    </section>
  );
}
