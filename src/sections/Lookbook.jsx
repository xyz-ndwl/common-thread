/* =========================================================
   LOOKBOOK — dark section: slanted photos with
   a large white "LOOKBOOK" on top.
   ========================================================= */
import { BRAND } from "../brand.js";

// [file, crop position] — aligned to the top so faces stay visible
const LOOKS = [
  ["look-3", "50% 0%"],
  ["halfzip-woman", "50% 0%"],
  ["leather-skirt", "50% 0%"],
  ["hero-bomber", "50% 0%"],
  ["tee-stairs", "50% 10%"],
  ["look-2", "50% 0%"],
];

export default function Lookbook() {
  return (
    <section className="lb" id="lookbook">
      <div className="lb-head">
        <span>Styled by {BRAND.name}</span>
        <a href="#products">Shop the collection →</a>
      </div>
      <div className="lb-strip">
        {LOOKS.map(([file, focus], i) => (
          <figure key={file} className="lb-panel" style={{ "--i": i }}>
            <img src={`assets/photos/models/${file}.webp`} alt={`${BRAND.name} look ${i + 1}`} loading="lazy" style={{ objectPosition: focus }} />
          </figure>
        ))}
        <h2 className="lb-word" data-text="Lookbook">Lookbook</h2>
      </div>
      <p className="lb-foot">
        <span>Drop 01 · {LOOKS.length} looks</span>
        <span>{BRAND.tagline}</span>
      </p>
    </section>
  );
}
