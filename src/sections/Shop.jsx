/* =========================================================
   SHOP — every product, with tabs: All · New · Tops · Bottoms · Outerwear.
   The "Shop by category" tiles open this section already filtered.
   ========================================================= */
import { useRef, useState } from "react";
import { PRODUCTS, SHOP_TABS, inTab, outfitWith, peso, srcSetOf } from "../data/products.js";
import { useFit } from "../context/FitContext.jsx";
import { useShop } from "../context/ShopContext.jsx";
import { BRAND } from "../brand.js";
import { CartAddIcon } from "../components/Icons.jsx";
import SizeBar from "./SizeBar.jsx";

function ProductCard({ p }) {
  const { selectOutfit, sizeFor } = useFit();
  const { addToBag, toast, openQuick } = useShop();
  // Selected color: changes the photo
  const [colorIdx, setColorIdx] = useState(0);
  const color = p.colors[colorIdx];
  const mine = sizeFor(p); // suggested size (once measurements are set)
  const look = outfitWith(p.id, color.name); // Fitting Room look with this product and color
  const [picked, setPicked] = useState(null); // size picked on the card
  const size = picked || mine;

  // For products in a look: open that look in the Fitting Room
  function view() {
    selectOutfit(look.id);
    document.getElementById("fit")?.scrollIntoView({ behavior: "smooth" });
  }
  function add() {
    if (!size) {
      toast("Pick your size first.");
      return;
    }
    addToBag([{ id: p.id, size, color: color.name }], `${p.name}, ${color.name} (${size}) added to bag`);
  }

  return (
    <article className="card" data-id={p.id}>
      <div className="card-media">
        {p.isNew && <span className="card-badge">New</span>}
        {/* Click the photo or name: quick view */}
        <button type="button" className="card-open" aria-label={`Quick view: ${p.name}, ${color.name}`} onClick={() => openQuick(p.id, color.name)}>
          <img src={color.small} srcSet={srcSetOf(color)} sizes="(max-width: 760px) 46vw, (max-width: 1000px) 30vw, (max-width: 1200px) 23vw, 18vw" alt="" loading="lazy" decoding="async" width="500" height="500" />
        </button>
        {/* Shown on hover, only for products in a look */}
        {look && (
          <div className="card-actions">
            <button type="button" className="chip-btn" onClick={view}>Try it on</button>
          </div>
        )}
      </div>
      <h3><button type="button" className="card-name" onClick={() => openQuick(p.id, color.name)}>{p.name}</button></h3>
      <p className="price">{peso(p.price)}</p>
      <div className="swatch-row">
        {p.colors.length > 1 && (
          <div className="swatches" role="group" aria-label={`${p.name} colors`}>
            {p.colors.map((c, i) => (
              <button
                key={c.name}
                type="button"
                className={`swatch-btn${i === colorIdx ? " is-on" : ""}`}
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
      <div className="card-sizes" role="group" aria-label={`${p.name} sizes`}>
        {Object.keys(p.sizes).map((s) => (
          <button
            key={s}
            type="button"
            className={`${s === size ? "is-on" : ""}${s === mine ? " is-mine" : ""}`.trim() || undefined}
            aria-pressed={s === size}
            title={s === mine ? "Suggested for you" : undefined}
            onClick={() => setPicked(s === picked ? null : s)}
          >
            {s}
          </button>
        ))}
        <button
          type="button"
          className="card-cart"
          aria-label={size ? `Add ${p.name}, ${color.name}, size ${size} to bag` : `Add ${p.name} to bag`}
          title={size ? `Add to bag (${size})` : "Add to bag"}
          onClick={add}
        >
          <CartAddIcon />
        </button>
      </div>
    </article>
  );
}

export default function Shop() {
  const { shopTab, setShopTab } = useShop();
  const items = PRODUCTS.filter((p) => inTab(p, shopTab));
  // After switching tabs: the cards fade in briefly (not on first load, which has its own reveal)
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
      <SizeBar />
      <div className={`shop-grid${switched.current ? " is-switched" : ""}`} id="shopGrid" role="tabpanel" key={shopTab}>
        {items.map((p) => <ProductCard key={p.id} p={p} />)}
      </div>
    </section>
  );
}
