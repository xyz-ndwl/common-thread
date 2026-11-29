import { useState } from "react";
import { NEW_IDS, findProduct, peso } from "../data/products.js";
import { useFit } from "../context/FitContext.jsx";
import { useShop } from "../context/ShopContext.jsx";
import { BRAND } from "../brand.js";

function ProductCard({ p }) {
  const { select, sizeFor } = useFit();
  const { addToBag, toast } = useShop();
  const canFit = true;
  const kind = p.isCutout ? "is-cutout" : p.hasPhoto ? "is-photo" : "";
  const [colorIdx, setColorIdx] = useState(0);
  const color = p.colors?.[colorIdx];
  const colorName = color?.name || p.color;
  const src = color?.photo || p.cardSrc;

  function view() {
    select(p.id);
    document.getElementById("fit")?.scrollIntoView({ behavior: "smooth" });
  }
  function add() {
    const size = sizeFor(p);
    if (!size) {
      view();
      toast("Type your height and weight to get your size first.");
      return;
    }
    addToBag([{ id: p.id, size, color: colorName }], `${p.name}, ${colorName} (${size}) added to bag`);
  }

  return (
    <article className="card" data-id={p.id}>
      <div className="card-media">
        {NEW_IDS.includes(p.id) && <span className="card-badge">New</span>}
        <img className={kind} src={src} alt={`${p.name}, ${colorName}`} loading="lazy" />
        <div className="card-actions">
          {canFit && <button type="button" className="chip-btn" onClick={view}>View in 3D</button>}
          <button type="button" className="chip-btn chip-dark" onClick={add}>Add to bag</button>
        </div>
      </div>
      <h3>{p.name}</h3>
      <p className="price">{peso(p.price)}</p>
      {p.colors?.length ? (
        <div className="swatch-row">
          <div className="swatches" role="group" aria-label={`${p.name} colors`}>
            {p.colors.map((c, i) => (
              <button
                key={c.name}
                type="button"
                className={`swatch swatch-btn${i === colorIdx ? " is-on" : ""}`}
                style={{ background: c.hex }}
                aria-label={c.name}
                aria-pressed={i === colorIdx}
                title={c.name}
                onClick={() => setColorIdx(i)}
              />
            ))}
          </div>
          <span className="color">{colorName}</span>
        </div>
      ) : p.swatches?.length ? (
        <p className="swatches" aria-label="Colors">
          {p.swatches.map((c) => <span key={c} className="swatch" style={{ background: c }} />)}
        </p>
      ) : (
        <p className="color">{p.color}</p>
      )}
    </article>
  );
}

export default function NewArrivals() {
  const { openSearch } = useShop();
  return (
    <section className="section" id="new">
      <div className="section-head">
        <div className="sec-title">
          <p className="sec-eyebrow">Collection {BRAND.year}</p>
          <h2>New Arrivals</h2>
        </div>
        <button type="button" className="view-all" onClick={() => openSearch(true)}>View all <span aria-hidden="true">→</span></button>
      </div>
      <div className="product-grid product-grid-new" id="newGrid">
        {NEW_IDS.map((id) => <ProductCard key={id} p={findProduct(id)} />)}
      </div>
    </section>
  );
}
