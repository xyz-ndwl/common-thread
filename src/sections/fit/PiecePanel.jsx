import { PRODUCTS, peso } from "../../data/products.js";
import { useFit } from "../../context/FitContext.jsx";
import { useShop } from "../../context/ShopContext.jsx";

export default function PiecePanel() {
  const { product, colorName, sizes, oneSize, rec, size, result, measures, select, chooseSize } = useFit();
  const { addToBag } = useShop();

  return (
    <div className="fit-panel">
      <p className="panel-step"><b>02</b> Your size</p>
      <h3 className="fit-title">Pick <br />a piece</h3>

      <div className="pick-row" id="picker">
        {PRODUCTS.map((p) => {
          const on = p.id === product?.id;
          return (
            <button key={p.id} type="button" className={`pick${on ? " is-on" : ""}`} aria-pressed={on} title={`${p.name}, ${p.color}`} onClick={() => select(p.id)}>
              <img src={p.thumbSrc} alt={`${p.name}, ${p.color}`} />
            </button>
          );
        })}
      </div>

      {!product ? (
        <div className="size-result" aria-live="polite">
          <p className="worn-note">Pick a piece above to see it in 3D and get your size.</p>
        </div>
      ) : (
      <div className="size-result" aria-live="polite">
        <div className="sr-head">
          <span className="sr-name">{product.name}<small>{colorName} · {peso(product.price)}</small></span>
          <span className="sr-size"><small>{size && size === rec && !oneSize ? "Suggested" : "Size"}</small><b>{size || "?"}</b></span>
        </div>

        {oneSize ? (
          <p className="worn-note">One size. Fits everyone.</p>
        ) : !measures ? (
          <p className="worn-note">Type your height and weight to get your size.</p>
        ) : (
          <>
            {result && (
              <p className="sr-verdict">
                <span className={`badge badge-${result.key}`}>{result.label}</span> {result.note}
              </p>
            )}
            <div className="sizes">
              {sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`size${s === size ? " is-on" : ""}${s === rec ? " is-rec" : ""}`}
                  aria-pressed={s === size}
                  onClick={() => chooseSize(product.id, s)}
                >
                  {s}
                </button>
              ))}
              <span className="rec-note">• suggested</span>
            </div>
          </>
        )}
      </div>
      )}

      <button
        type="button"
        className="btn btn-solid btn-block"
        id="addOutfit"
        disabled={!product || !size}
        onClick={() => addToBag([{ id: product.id, size, color: colorName }], `${product.name}, ${colorName} (${size}) added to bag`)}
      >
        {size ? `Add to bag · ${size}` : "Add to bag"}
      </button>
    </div>
  );
}
