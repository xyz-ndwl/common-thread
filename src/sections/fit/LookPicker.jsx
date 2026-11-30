/* Fitting Room left panel: ‹ 02 / 06 › and the look thumbnails */
import { OUTFITS, findProduct, has3d, thumbFor } from "../../data/products.js";
import { useFit } from "../../context/FitContext.jsx";

const two = (n) => String(n).padStart(2, "0");

function Arrow({ dir, onClick }) {
  return (
    <button type="button" className="fr-arrow" aria-label={dir < 0 ? "Previous look" : "Next look"} onClick={onClick}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d={dir < 0 ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"} /></svg>
    </button>
  );
}

export default function LookPicker() {
  const { body, outfit, selectOutfit } = useFit();
  const idx = OUTFITS.indexOf(outfit); // -1 when nothing is selected
  const go = (dir) => {
    const from = idx < 0 && dir < 0 ? 0 : idx;
    selectOutfit(OUTFITS[(from + dir + OUTFITS.length) % OUTFITS.length].id);
  };

  return (
    <div className="fr-looks">
      <div className="fr-count">
        <Arrow dir={-1} onClick={() => go(-1)} />
        <span>{idx < 0 ? "Pick a look" : `${two(idx + 1)} / ${two(OUTFITS.length)}`}</span>
        <Arrow dir={1} onClick={() => go(1)} />
      </div>

      <div className="fr-grid" role="group" aria-label="Looks">
        {OUTFITS.map((o) => {
          const on = o === outfit;
          const in3d = has3d(o, body.type); // has 3D for the selected fit (Women / Men)
          return (
            <button key={o.id} type="button" className={`fr-look${on ? " is-on" : ""}`} aria-pressed={on} aria-label={`${o.name}${in3d ? ", in 3D" : ""}`} onClick={() => selectOutfit(o.id)}>
              <span className="fr-thumbs">
                {o.pieces.map((x) => <img key={x.id} src={thumbFor(findProduct(x.id), x.color)} alt="" />)}
              </span>
              {in3d && <span className="fr-tag">3D</span>}
              <span className="fr-name">{o.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
