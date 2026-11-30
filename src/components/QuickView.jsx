/* =========================================================
   QUICK VIEW — larger photo, colors, sizes, size chart and details
   of one product, without leaving the Shop.
   ========================================================= */
import { useEffect, useState } from "react";
import { findProduct, outfitWith, peso } from "../data/products.js";
import { useShop } from "../context/ShopContext.jsx";
import { useFit } from "../context/FitContext.jsx";
import Modal from "./Modal.jsx";

// Size chart columns per category
const CATEGORY = { top: "Tops", bottom: "Bottoms", outerwear: "Outerwear" };

const CHART = {
  top: [["chest", "Chest"], ["length", "Length"]],
  outerwear: [["chest", "Chest"], ["length", "Length"]],
  bottom: [["waist", "Waist"], ["hip", "Hip"], ["length", "Outseam"]],
};

function Body({ p, startColor, close }) {
  const { addToBag, toast } = useShop();
  const { selectOutfit, sizeFor, recFor, verdictFor, openSize } = useFit();
  const [colorIdx, setColorIdx] = useState(Math.max(0, p.colors.findIndex((c) => c.name === startColor)));
  const color = p.colors[colorIdx];
  const mine = recFor(p); // suggested from the shopper's measurements
  const [picked, setPicked] = useState(null);
  const size = picked || sizeFor(p);
  const fit = verdictFor(p, size);
  const sizes = Object.keys(p.sizes);

  const look = outfitWith(p.id, color.name);
  // In the Fitting Room: open the look with this piece, if there is one
  function toFit() {
    if (look) selectOutfit(look.id);
    close();
    document.getElementById("fit")?.scrollIntoView({ behavior: "smooth" });
  }
  // No measurements yet: close the quick view and go to the size form above The Shop
  function addSize() {
    close();
    openSize();
  }
  function add() {
    if (!size) return toast("Pick your size first.");
    addToBag([{ id: p.id, size, color: color.name }], `${p.name}, ${color.name} (${size}) added to bag`);
    close();
  }

  return (
    <div className="qv">
      <div className="qv-media">
        {p.isNew && <span className="card-badge">New</span>}
        <img src={color.photo} alt={`${p.name}, ${color.name}`} />
      </div>

      <div className="qv-info">
        {/* The name is in the window header (sticky at the top) */}
        <div className="qv-top">
          <p className="qv-cat">{CATEGORY[p.category]}{p.isNew && <span> · New</span>}</p>
          <p className="qv-price">{peso(p.price)}</p>
        </div>

        <section className="qv-block">
          <p className="qv-label">Color <b>{color.name}</b></p>
          <div className="swatches qv-swatches" role="group" aria-label="Colors">
            {p.colors.map((c, i) => (
              <button key={c.name} type="button" className={`swatch-btn${i === colorIdx ? " is-on" : ""}`}
                style={{ background: c.hex }} aria-label={c.name} aria-pressed={i === colorIdx} title={c.name}
                onClick={() => setColorIdx(i)} />
            ))}
          </div>
        </section>

        <section className="qv-block">
          <div className="qv-label-row">
            <p className="qv-label">Size</p>
            {mine ? (
              <p className="qv-mine">Your size <b>{mine}</b></p>
            ) : (
              <button type="button" className="qv-link" onClick={addSize}>Get your size →</button>
            )}
          </div>
          <div className="card-sizes qv-sizes" role="group" aria-label="Sizes">
            {sizes.map((s) => (
              <button key={s} type="button" className={`${s === size ? "is-on" : ""}${s === mine ? " is-mine" : ""}`.trim() || undefined}
                aria-pressed={s === size} onClick={() => setPicked(s === picked ? null : s)}>{s}</button>
            ))}
          </div>
          {fit && (
            <p className="qv-fit"><span className={`badge badge-${fit.key}`}>{fit.label}</span> {size !== mine && <>In {size}: </>}{fit.note}</p>
          )}
        </section>

        <div className="qv-actions">
          <button type="button" className="btn btn-solid btn-block" onClick={add}>
            {size ? `Add to bag · ${size}` : "Add to bag"}
          </button>
          {look && <button type="button" className="btn btn-block qv-3d" onClick={toFit}>Try it on in 3D</button>}
        </div>

        <section className="qv-block">
          <p className="qv-label">Details</p>
          <ul className="qv-features">{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
        </section>

        <details className="qv-chart-wrap">
          <summary>Size chart <small>cm</small><span className="qv-plus" aria-hidden="true" /></summary>
          <table className="qv-chart">
            <thead><tr><th scope="col">Size</th>{CHART[p.category].map(([, label]) => <th key={label} scope="col">{label}</th>)}</tr></thead>
            <tbody>
              {sizes.map((s) => (
                <tr key={s} className={s === size ? "is-on" : undefined}>
                  <th scope="row">{s}</th>
                  {CHART[p.category].map(([k]) => <td key={k}>{p.sizes[s][k]}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </div>
    </div>
  );
}

export default function QuickView() {
  const { quick, closeQuick } = useShop();
  const p = quick && findProduct(quick.id);
  // remember the last product so the content stays visible while closing
  const [last, setLast] = useState(null);
  useEffect(() => { if (quick) setLast(quick); }, [quick]);
  const shown = p ? quick : last;
  const prod = shown && findProduct(shown.id);
  return (
    <Modal open={!!p} onClose={closeQuick} title={prod?.name || ""} className="info quick">
      {prod && <Body key={`${shown.id}-${shown.color}`} p={prod} startColor={shown.color} close={closeQuick} />}
    </Modal>
  );
}
