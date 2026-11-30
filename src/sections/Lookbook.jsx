import { BRAND } from "../brand.js";

const LOOKS = [
  ["look-3", "50% 18%"],
  ["halfzip-woman", "50% 25%"],
  ["leather-skirt", "50% 25%"],
  ["hero-bomber", "50% 20%"],
  ["tee-stairs", "50% 40%"],
  ["look-2", "50% 20%"],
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
          <figure key={file} className="lb-panel">
            <img src={`assets/photos/models/${file}.webp`} alt={`${BRAND.name} look ${i + 1}`} loading="lazy" style={{ objectPosition: focus }} />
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
