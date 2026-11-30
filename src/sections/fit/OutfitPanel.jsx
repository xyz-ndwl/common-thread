import { OUTFITS, findProduct, peso, thumbFor } from "../../data/products.js";
import { useFit } from "../../context/FitContext.jsx";
import { useShop } from "../../context/ShopContext.jsx";
import { sizeSummary } from "../../components/SizeForm.jsx";

function PieceRow({ piece }) {
  const { recFor, sizeFor, verdictFor, chooseSize } = useFit();
  const p = findProduct(piece.id);
  const rec = recFor(p);
  const size = sizeFor(p);
  const v = verdictFor(p, size);
  return (
    <li className="look-piece">
      <img src={thumbFor(p, piece.color)} alt="" />
      <div className="lp-info">
        <p className="lp-name">{p.name}</p>
        <p className="lp-meta">{piece.color} · {peso(p.price)}</p>
        <div className="card-sizes lp-sizes" role="group" aria-label={`${p.name} size`}>
          {Object.keys(p.sizes).map((s) => (
            <button key={s} type="button" className={`${s === size ? "is-on" : ""}${s === rec ? " is-mine" : ""}`.trim() || undefined}
              aria-pressed={s === size} title={s === rec ? "Suggested for you" : undefined} onClick={() => chooseSize(p.id, s)}>{s}</button>
          ))}
        </div>
        {v && <p className="lp-verdict"><span className={`badge badge-${v.key}`}>{v.label}</span> {v.note}</p>}
      </div>
    </li>
  );
}

export default function OutfitPanel() {
  const { body, outfit, measures, selectOutfit, sizeFor, openSize } = useFit();
  const { addToBag, toast } = useShop();
  const pieces = outfit ? outfit.pieces.map((x) => ({ ...x, p: findProduct(x.id) })) : [];
  const total = pieces.reduce((n, x) => n + x.p.price, 0);

  function addOutfit() {
    const entries = pieces.map((x) => ({ id: x.id, color: x.color, size: sizeFor(x.p) }));
    if (entries.some((e) => !e.size)) return toast("Pick a size for each piece first.");
    addToBag(entries, `${outfit.name} outfit added to bag (${entries.length} pieces)`);
  }

  return (
    <div className="fit-panel">
      <div className={`fit-you${measures ? "" : " is-empty"}`}>
        <span className="fy-label">Your size</span>
        <span className="fy-value">{measures ? sizeSummary(body, measures) : "Not set yet"}</span>
        <button type="button" className="fy-btn" onClick={openSize}>{measures ? "Edit" : "Add your size"}</button>
      </div>

      <h3 className="fit-title">Pick <br />a look</h3>

      <div className="look-grid" role="group" aria-label="Looks">
        {OUTFITS.map((o) => {
          const on = o.id === outfit?.id;
          return (
            <button key={o.id} type="button" className={`look${on ? " is-on" : ""}`} aria-pressed={on} onClick={() => selectOutfit(o.id)}>
              <span className="look-thumbs" aria-hidden="true">
                {o.pieces.map((x) => <img key={x.id} src={thumbFor(findProduct(x.id), x.color)} alt="" />)}
              </span>
              <span className="look-name">{o.name}</span>
            </button>
          );
        })}
      </div>

      {!outfit ? (
        <p className="worn-note">Pick a look to try it on in 3D and get your size for every piece.</p>
      ) : (
        <>
          {!measures && <p className="worn-note">Add your size to see which size fits you in each piece.</p>}
          <ul className="look-pieces">{pieces.map((x) => <PieceRow key={x.id} piece={x} />)}</ul>
          {outfit.extra && <p className="look-extra">Also worn: {outfit.extra} (not sold separately).</p>}
        </>
      )}

      <div className="look-foot">
        {outfit && <div className="fit-total"><span>Outfit total</span><b>{peso(total)}</b></div>}
        <button type="button" className="btn btn-solid btn-block" id="addOutfit" disabled={!outfit} onClick={addOutfit}>
          Add outfit to bag
        </button>
      </div>
    </div>
  );
}
