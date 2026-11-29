import { useRef, useState } from "react";
import { PRODUCTS, SHOP_TABS, inTab, peso } from "../data/products.js";
import { useFit } from "../context/FitContext.jsx";
import { useShop } from "../context/ShopContext.jsx";
import { BRAND } from "../brand.js";

function matchPhotoBg(e) {
  const img = e.currentTarget;
  try {
    const c = document.createElement("canvas");
    c.width = c.height = 1;
    const ctx = c.getContext("2d");
    ctx.drawImage(img, 4, 4, 1, 1, 0, 0, 1, 1);
    const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
    img.parentElement.style.setProperty("--photo-bg", `rgb(${r}, ${g}, ${b})`);
  } catch {  }
}

function ProductCard({ p }) {
  const { select, sizeFor } = useFit();
  const { addToBag, toast } = useShop();
  const [colorIdx, setColorIdx] = useState(0);
  const color = p.colors[colorIdx];

  function view() {
    select(p.id, color.name);
    document.getElementById("fit")?.scrollIntoView({ behavior: "smooth" });
  }
  function add() {
    const size = sizeFor(p);
    if (!size) {
      view();
      toast("Type your height and weight to get your size first.");
      return;
    }
    addToBag([{ id: p.id, size, color: color.name }], `${p.name}, ${color.name} (${size}) added to bag`);
  }

  return (
    <article className="card" data-id={p.id}>
      <div className="card-media">
        {p.isNew && <span className="card-badge">New</span>}
        <img className="is-photo" src={color.photo} alt={`${p.name}, ${color.name}`} loading="lazy" onLoad={matchPhotoBg} />
        <div className="card-actions">
          <button type="button" className="chip-btn" onClick={view}>{p.model3d ? "View in 3D" : "Get my size"}</button>
          <button type="button" className="chip-btn chip-dark" onClick={add}>Add to bag</button>
        </div>
      </div>
      <h3>{p.name}</h3>
      <p className="price">{peso(p.price)}</p>
      <div className="swatch-row">
        {p.colors.length > 1 && (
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
        )}
        <span className="color">{color.name}</span>
      </div>
    </article>
  );
}

export default function Shop() {
  const { shopTab, setShopTab } = useShop();
  const items = PRODUCTS.filter((p) => inTab(p, shopTab));
  const firstTab = useRef(shopTab);
  const switched = useRef(false);
  if (shopTab !== firstTab.current) switched.current = true;

  return (
    <section className="section" id="products">
      <div className="section-head">
        <div className="sec-title">
          <p className="sec-eyebrow">Collection {BRAND.year}</p>
          <h2>The Shop</h2>
        </div>
        <div className="shop-tabs" role="tablist" aria-label="Filter pieces">
          {SHOP_TABS.map((t) => {
            const n = PRODUCTS.filter((p) => inTab(p, t.key)).length;
            const on = t.key === shopTab;
            return (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={on}
                aria-controls="shopGrid"
                className={`shop-tab${on ? " is-on" : ""}`}
                onClick={() => setShopTab(t.key)}
              >
                {t.label} <sup>{n}</sup>
              </button>
            );
          })}
        </div>
      </div>
      <div className={`product-grid shop-grid${switched.current ? " is-switched" : ""}`} id="shopGrid" role="tabpanel" key={shopTab}>
        {items.map((p) => <ProductCard key={p.id} p={p} />)}
      </div>
    </section>
  );
}
