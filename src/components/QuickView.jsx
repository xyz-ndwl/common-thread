import { useEffect, useState } from "react";
import { findProduct, outfitWith, peso } from "../data/products.js";
import { useShop } from "../context/ShopContext.jsx";
import { useFit } from "../context/FitContext.jsx";
import Modal from "./Modal.jsx";

const CHART = {
  top: [["chest", "Chest (pit to pit)"], ["length", "Length"]],
  outerwear: [["chest", "Chest (pit to pit)"], ["length", "Length"]],
  bottom: [["waist", "Waist"], ["hip", "Hip"], ["length", "Outseam"]],
};

function Body({ p, startColor, close }) {
  const { addToBag, toast } = useShop();
  const { selectOutfit, sizeFor, recFor, verdictFor, openSize } = useFit();
  const [colorIdx, setColorIdx] = useState(Math.max(0, p.colors.findIndex((c) => c.name === startColor)));
  const color = p.colors[colorIdx];
  const mine = recFor(p);
  const [picked, setPicked] = useState(null);
  const size = picked || sizeFor(p);
  const fit = verdictFor(p, size);
  const sizes = Object.keys(p.sizes);

  const look = outfitWith(p.id, color.name);
  function toFit() {
    if (look) selectOutfit(look.id);
    close();
    document.getElementById("fit")?.scrollIntoView({ behavior: "smooth" });
  }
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
        <p className="price qv-price">{peso(p.price)}</p>

        <p className="qv-label">Color <b>{color.name}</b></p>
        <div className="swatches qv-swatches" role="group" aria-label="Colors">
          {p.colors.map((c, i) => (
            <button key={c.name} type="button" className={`swatch swatch-btn${i === colorIdx ? " is-on" : ""}`}
              style={{ background: c.hex }} aria-label={c.name} aria-pressed={i === colorIdx} title={c.name}
              onClick={() => setColorIdx(i)} />
          ))}
        </div>

        {mine ? (
          <div className="qv-you">
            <p>Your size: <b>{mine}</b></p>
            {fit && <p className="qv-fit"><span className={`badge badge-${fit.key}`}>{fit.label}</span> {size !== mine && <>In {size}: </>}{fit.note}</p>}
          </div>
        ) : (
          <div className="qv-you is-empty">
            <p>Want your size for this piece?</p>
            <button type="button" className="qv-link" onClick={addSize}>Add your size →</button>
          </div>
        )}
        <p className="qv-label">Size</p>
        <div className="card-sizes qv-sizes" role="group" aria-label="Sizes">
          {sizes.map((s) => (
            <button key={s} type="button" className={`${s === size ? "is-on" : ""}${s === mine ? " is-mine" : ""}`.trim() || undefined}
              aria-pressed={s === size} onClick={() => setPicked(s === picked ? null : s)}>{s}</button>
          ))}
        </div>

        <div className="qv-actions">
          <button type="button" className="btn btn-solid btn-block" onClick={add}>
            {size ? `Add to bag · ${size}` : "Add to bag"}
          </button>
          {look && <button type="button" className="btn btn-block qv-3d" onClick={toFit}>Try it on in 3D</button>}
        </div>

        <h3>Details</h3>
        <ul className="qv-features">{p.features.map((f) => <li key={f}>{f}</li>)}</ul>

        <details className="qv-chart-wrap">
          <summary>See size chart <small>cm</small></summary>
          <div className="table-wrap">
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
          </div>
        </details>
      </div>
    </div>
  );
}

export default function QuickView() {
  const { quick, closeQuick } = useShop();
  const p = quick && findProduct(quick.id);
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
