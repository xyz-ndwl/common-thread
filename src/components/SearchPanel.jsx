import { useEffect, useRef, useState } from "react";
import { PRODUCTS, peso } from "../data/products.js";
import { useShop } from "../context/ShopContext.jsx";
import { SearchIcon } from "./Icons.jsx";

// Scroll to the product in the Shop and highlight it
function showProduct(id) {
  const el = document.querySelector(`#shopGrid [data-id="${id}"]`);
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "center" });
  el.classList.remove("is-flash");
  void el.offsetWidth; // restart the animation
  el.classList.add("is-flash");
}

export default function SearchPanel() {
  const { search, closeSearch, setShopTab } = useShop();
  const [query, setQuery] = useState("");
  const input = useRef(null);

  useEffect(() => {
    if (!search.open) return;
    setQuery("");
    input.current?.focus();
  }, [search.open]);

  const q = query.trim().toLowerCase();
  const hits = PRODUCTS.filter((p) => [p.name, p.category, ...p.colors.map((c) => c.name), ...(p.features || [])].join(" ").toLowerCase().includes(q));

  return (
    <div className="search-panel" id="searchPanel" hidden={!search.open}>
      <div className="search-inner">
        <label className="search-field">
          <SearchIcon />
          <input
            ref={input}
            type="search"
            placeholder="Search hoodies, jeans, jerseys…"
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
          <li className="search-hint">Try “hoodie”, “jeans” or “burgundy”.</li>
        ) : hits.length ? (
          hits.map((p) => (
            <li key={p.id}>
              <button type="button" className="search-hit" onClick={() => { closeSearch(); setShopTab("all"); requestAnimationFrame(() => showProduct(p.id)); }}>
                <span className="bag-thumb"><img src={p.thumbSrc} alt="" /></span>
                <span><b>{p.name}</b><small>{p.colors.map((c) => c.name).join(" · ")}</small></span>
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
