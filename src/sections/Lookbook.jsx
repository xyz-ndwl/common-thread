import { BRAND } from "../brand.js";

const LOOKS = [1, 2, 3, 4];

export default function Lookbook() {
  return (
    <section className="lb" id="lookbook">
      <div className="lb-head">
        <span>Styled by {BRAND.name}</span>
        <a href="#new">Shop the look →</a>
      </div>
      <div className="lb-strip">
        {LOOKS.map((n) => (
          <figure key={n} className="lb-panel">
            <img src={`assets/photos/models/look-${n}.webp`} alt={`${BRAND.name} look ${n}`} loading="lazy" />
          </figure>
        ))}
        <h2 className="lb-word">Lookbook</h2>
      </div>
      <p className="lb-foot">
        <span>Drop 01 · {LOOKS.length} looks</span>
        <span>{BRAND.tagline}</span>
      </p>
    </section>
  );
}
