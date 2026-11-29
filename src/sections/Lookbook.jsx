import { BRAND } from "../brand.js";

const LOOKS = [1, 2, 3, 4];

export default function Lookbook() {
  return (
    <section className="section" id="lookbook">
      <div className="section-head">
        <div className="sec-title">
          <p className="sec-eyebrow">Fits that passed the check</p>
          <h2>Lookbook</h2>
        </div>
        <a href="#new" className="view-all">Shop the look <span aria-hidden="true">→</span></a>
      </div>
      <div className="gallery-grid">
        {LOOKS.map((n) => (
          <figure key={n} className="slot look">
            <img src={`assets/photos/models/look-${n}.webp`} alt={`${BRAND.name} Look ${n}`} loading="lazy" />
          </figure>
        ))}
      </div>
    </section>
  );
}
