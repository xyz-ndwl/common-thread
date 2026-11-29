import { useEffect, useRef, useState } from "react";
import { PRODUCTS, peso } from "../data/products.js";
import { useShop } from "../context/ShopContext.jsx";
import { SearchIcon } from "./Icons.jsx";

function showProduct(id) {
  const el = document.querySelector(`#newGrid [data-id="${id}"]`);
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "center" });
  el.classList.remove("is-flash");
  void el.offsetWidth;
  el.classList.add("is-flash");
}

export default function SearchPanel() {
  const { search, closeSearch } = useShop();
  const [query, setQuery] = useState("");
  const input = useRef(null);

  useEffect(() => {
    if (!search.open) return;
    setQuery("");
    input.current?.focus();
  }, [search.open]);

  const q = query.trim().toLowerCase();
  const hits = PRODUCTS.filter((p) => [p.name, p.color, p.category, ...(p.features || [])].join(" ").toLowerCase().includes(q));

  return (
    <div className="search-panel" id="searchPanel" hidden={!search.open}>
      <div className="search-inner">
        <label className="search-field">
          <SearchIcon />
          <input
            ref={input}
            type="search"
            placeholder="Search hoodies, cargo, caps…"
            aria-label="Search products"
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <button type="button" className="text-btn" onClick={closeSearch}>Close</button>
      </div>
      <ul className="search-results">
        {!q && !search.showAll ? (
          <li className="search-hint">Try “hoodie”, “cargo” or “black”.</li>
        ) : hits.length ? (
          hits.map((p) => (
            <li key={p.id}>
              <button type="button" className="search-hit" onClick={() => { closeSearch(); showProduct(p.id); }}>
                <span className="bag-thumb"><img className={p.isCutout ? "is-cutout" : "is-photo"} src={p.cardSrc} alt="" /></span>
                <span><b>{p.name}</b><small>{p.color}</small></span>
                <span className="price">{peso(p.price)}</span>
              </button>
            </li>
          ))
        ) : (
          <li className="search-hint">No pieces match “{query}”.</li>
        )}
      </ul>
    </div>
  );
}
