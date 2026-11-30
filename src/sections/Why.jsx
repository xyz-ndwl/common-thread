import { BRAND } from "../brand.js";

const POINTS = [
  {
    title: "Right size, first time",
    text: "Sizes come from each garment's real measurements, not a generic chart.",
    icon: <><rect x="3" y="11" width="26" height="10" /><path d="M8 11v4M13 11v6M18 11v4M23 11v6" /></>,
  },
  {
    title: "Fewer returns",
    text: "See it in 3D and get your size before you buy, not after.",
    icon: <><path d="M6 13a10 10 0 1 1 1 9" /><path d="M6 6v7h7" /></>,
  },
  {
    title: "Built to mix",
    text: "Easy colors and clean cuts that pair with everything you own.",
    icon: <><rect x="4" y="4" width="10" height="10" /><rect x="18" y="4" width="10" height="10" /><rect x="4" y="18" width="10" height="10" /><rect x="18" y="18" width="10" height="10" /></>,
  },
  {
    title: "Made to last",
    text: "Heavyweight fabrics and reinforced seams, made to be worn hard.",
    icon: <><path d="M16 3 5 7v8c0 7 5 12 11 14 6-2 11-7 11-14V7Z" /><path d="m11 16 4 4 7-8" /></>,
  },
];

export default function Why() {
  return (
    <section className="section why" id="why">
      <div className="section-head">
        <div className="sec-title">
          <p className="sec-eyebrow">Our promise</p>
          <h2>Why {BRAND.name}</h2>
        </div>
      </div>
      <div className="why-split">
        {/* Text panel instead of a photo, so Lookbook photos aren't repeated */}
        <div className="why-statement">
          <span>Built for the body you have</span>
          <b>Real fit.<br />Real people.</b>
          <span className="barcode" aria-hidden="true" />
        </div>
        <ul className="why-grid">
          {POINTS.map((pt) => (
            <li key={pt.title}>
              <svg viewBox="0 0 32 32" aria-hidden="true">{pt.icon}</svg>
              <h3>{pt.title}</h3>
              <p>{pt.text}</p>
              <svg className="why-line" aria-hidden="true"><rect width="100%" height="100%" pathLength="1" /></svg>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
