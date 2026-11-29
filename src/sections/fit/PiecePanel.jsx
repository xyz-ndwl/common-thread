import { peso } from "../../data/products.js";
import { GROUPS, piecesFor, useFit } from "../../context/FitContext.jsx";
import { useShop } from "../../context/ShopContext.jsx";
import { verdict } from "../../lib/fit.js";

function WornItem({ item, active }) {
  const { body, chooseSize, setActive } = useFit();
  const { product, size, rec } = item;
  const v = verdict(product, size, body);
  const sizes = Object.keys(product.sizes);

  return (
    <div className={`worn-item${active ? " is-active" : ""}`} title="Show in 3D" onClick={() => setActive(product.id)}>
      <div className="worn-head">
        <span className="worn-name">{product.name}</span>
        <span className={`badge badge-${v.key}`}>{v.label}</span>
      </div>
      {sizes.length > 1 && (
        <div className="sizes">
          {sizes.map((s) => (
            <button
              key={s}
              type="button"
              className={`size${s === size ? " is-on" : ""}${s === rec ? " is-rec" : ""}`}
              aria-pressed={s === size}
              onClick={(e) => { e.stopPropagation(); chooseSize(product.id, s); }}
            >
              {s}
            </button>
          ))}
          <span className="rec-note">• best match</span>
        </div>
      )}
      <p className="worn-note">{v.note}</p>
    </div>
  );
}

export default function PiecePanel() {
  const { outfit, items, activeItem, togglePiece } = useFit();
  const { addToBag } = useShop();
  const total = items.reduce((sum, i) => sum + i.product.price, 0);

  function addOutfit() {
    const n = items.length;
    addToBag(
      items.map(({ product, size }) => ({ id: product.id, size })),
      `Fit checked ✓ ${n} ${n === 1 ? "piece" : "pieces"} added to bag`
    );
  }

  return (
    <div className="fit-panel">
      <p className="panel-step"><b>02</b> Your size</p>
      <h3 className="fit-title">Pick <br />a piece</h3>
      <div id="picker">
        {GROUPS.map((g) => (
          <div className="pick-group" key={g.key}>
            <p className="pick-label">{g.label}</p>
            <div className="pick-row">
              {piecesFor(g.key).map((p) => {
                const on = outfit[g.key] === p.id;
                return (
                  <button key={p.id} type="button" className={`pick${on ? " is-on" : ""}`} aria-pressed={on} title={`${p.name}, ${p.color}`} onClick={() => togglePiece(p.id)}>
                    <img src={p.thumbSrc} alt={`${p.name}, ${p.color}`} />
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <div className="worn" id="worn">
        {items.length ? (
          items.map((item) => <WornItem key={item.product.id} item={item} active={activeItem?.product === item.product} />)
        ) : (
          <p className="worn-note">Pick a piece above to run your fit check and get your size.</p>
        )}
      </div>
      <div className="fit-total">
        <span>Outfit total</span>
        <b>{peso(total)}</b>
      </div>
      <button type="button" className="btn btn-solid btn-block" id="addOutfit" disabled={items.length === 0} onClick={addOutfit}>Add outfit to bag</button>
    </div>
  );
}
