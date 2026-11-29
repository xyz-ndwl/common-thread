import { NEW_IDS, findProduct, peso } from "../data/products.js";
import { useFit } from "../context/FitContext.jsx";
import { useShop } from "../context/ShopContext.jsx";
import { BRAND } from "../brand.js";

function ProductCard({ p }) {
  const { select, sizeFor } = useFit();
  const { addToBag, toast } = useShop();
  const canFit = true;
  const kind = p.isCutout ? "is-cutout" : p.hasPhoto ? "is-photo" : "";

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
    addToBag([{ id: p.id, size }], `${p.name} (${size}) added to bag`);
  }

  return (
    <article className="card" data-id={p.id}>
      <div className="card-media">
        {NEW_IDS.includes(p.id) && <span className="card-badge">New</span>}
        <img className={kind} src={p.cardSrc} alt={`${p.name}, ${p.color}`} loading="lazy" />
        <div className="card-actions">
          {canFit && <button type="button" className="chip-btn" onClick={view}>View in 3D</button>}
          <button type="button" className="chip-btn chip-dark" onClick={add}>Add to bag</button>
        </div>
      </div>
      <h3>{p.name}</h3>
      <p className="price">{peso(p.price)}</p>
      {p.swatches?.length ? (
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
