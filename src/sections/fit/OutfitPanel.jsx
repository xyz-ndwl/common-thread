/* Fitting Room right panel: the pieces in the look, their sizes, the total, and "Add outfit to bag" */
import { findProduct, peso, thumbFor } from "../../data/products.js";
import { useFit } from "../../context/FitContext.jsx";
import { useShop } from "../../context/ShopContext.jsx";

const STEPS = [
  ["Add your size", "Height and weight, once."],
  ["Pick a look", "Six outfits, styled for you."],
  ["Try it on in 3D", "Drag to see every side."],
];

function Piece({ piece }) {
  const { recFor, sizeFor, verdictFor, chooseSize } = useFit();
  const p = findProduct(piece.id);
  const rec = recFor(p);
  const size = sizeFor(p);
  const fit = verdictFor(p, size);
  return (
    <li className="fr-piece">
      <img src={thumbFor(p, piece.color)} alt="" />
      <div>
        <p className="fr-piece-name">{p.name}</p>
        <p className="fr-piece-meta">{piece.color} · {peso(p.price)}</p>
      </div>
      <div className="fr-sizes" role="group" aria-label={`${p.name} size`}>
        {Object.keys(p.sizes).map((s) => (
          <button key={s} type="button" className={s === size ? "is-on" : undefined} aria-pressed={s === size} title={s === rec ? "Suggested for you" : undefined} onClick={() => chooseSize(p.id, s)}>
            {s}{s === rec && <i aria-hidden="true" />}
          </button>
        ))}
      </div>
      {fit && <p className="fr-verdict"><b className={fit.key === "tight" ? "is-tight" : undefined}>{fit.label}</b> {fit.note}</p>}
    </li>
  );
}

export default function OutfitPanel() {
  const { outfit, measures, sizeFor, openSize } = useFit();
  const { addToBag, toast } = useShop();

  if (!outfit) {
    return (
      <aside className="fr-panel">
        <h3>How it works</h3>
        <ol className="fr-steps">
          {STEPS.map(([title, text], i) => (
            <li key={title}><span>0{i + 1}</span><b>{title}</b><small>{text}</small></li>
          ))}
        </ol>
        {!measures && <button type="button" className="fr-add" onClick={() => openSize()}>Add your size</button>}
      </aside>
    );
  }

  const pieces = outfit.pieces.map((x) => ({ ...x, p: findProduct(x.id) }));
  const total = pieces.reduce((n, x) => n + x.p.price, 0);

  function addOutfit() {
    const entries = pieces.map((x) => ({ id: x.id, color: x.color, size: sizeFor(x.p) }));
    if (entries.some((e) => !e.size)) return toast("Pick a size for each piece first.");
    addToBag(entries, `${outfit.name} outfit added to bag (${entries.length} pieces)`);
  }

  return (
    <aside className="fr-panel">
      <h3>{outfit.name}</h3>
      <ul className="fr-pieces">{pieces.map((x) => <Piece key={x.id} piece={x} />)}</ul>
      {outfit.extra && <p className="fr-note">Also worn: {outfit.extra} (not sold separately).</p>}
      {!measures && (
        <p className="fr-note"><button type="button" onClick={() => openSize()}>Add your size</button> to see which size fits you.</p>
      )}
      <p className="fr-total"><span>Outfit total</span><b>{peso(total)}</b></p>
      <button type="button" className="fr-add" onClick={addOutfit}>Add outfit to bag</button>
    </aside>
  );
}
