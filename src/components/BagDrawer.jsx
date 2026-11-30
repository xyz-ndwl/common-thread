import { useEffect, useRef } from "react";
import { findProduct, peso, thumbFor } from "../data/products.js";
import { FREE_SHIP, useShop } from "../context/ShopContext.jsx";
import { CloseIcon } from "./Icons.jsx";

export default function BagDrawer() {
  const { user, bag, bagOpen, setBagOpen, changeQty, removeLine, checkout, setShopTab } = useShop();
  const closeBtn = useRef(null);
  const count = bag.reduce((n, i) => n + i.qty, 0);
  const subtotal = bag.reduce((sum, i) => sum + findProduct(i.id).price * i.qty, 0);
  const left = FREE_SHIP - subtotal;

  useEffect(() => {
    document.body.classList.toggle("no-scroll", bagOpen);
    if (bagOpen) closeBtn.current?.focus();
  }, [bagOpen]);

  return (
    <>
      <div className="scrim" hidden={!bagOpen} onClick={() => setBagOpen(false)} />
      <aside className={`drawer${bagOpen ? " is-open" : ""}`} id="bagDrawer" aria-label="Shopping bag" aria-hidden={!bagOpen} inert={bagOpen ? undefined : ""}>
        <div className="drawer-head">
          <h2>Your bag <span>{count ? `(${count})` : ""}</span></h2>
          <button ref={closeBtn} type="button" className="icon-btn" aria-label="Close bag" onClick={() => setBagOpen(false)}>
            <CloseIcon />
          </button>
        </div>
        <div className="ship-meter">
          {count > 0 && (
            <>
              <p>{left > 0 ? <>You're <b>{peso(left)}</b> away from free shipping.</> : <>You've unlocked <b>free shipping</b>.</>}</p>
              <span className="ship-bar"><span style={{ width: `${Math.min(100, (subtotal / FREE_SHIP) * 100)}%` }} /></span>
            </>
          )}
        </div>
        <ul className="bag-list">
          {count ? (
            bag.map((line, idx) => {
              const p = findProduct(line.id);
              return (
                <li className="bag-item" key={`${line.id}-${line.size}-${line.color || ""}`}>
                  <div className="bag-thumb"><img src={thumbFor(p, line.color)} alt="" /></div>
                  <div className="bag-info">
                    <p className="bag-name">{p.name}</p>
                    <p className="bag-meta">{line.color || p.color} · {line.size}</p>
                    <div className="qty" role="group" aria-label={`Quantity for ${p.name}`}>
                      <button type="button" aria-label="Decrease" onClick={() => changeQty(idx, -1)}>−</button>
                      <span>{line.qty}</span>
                      <button type="button" aria-label="Increase" onClick={() => changeQty(idx, 1)}>+</button>
                    </div>
                  </div>
                  <div className="bag-side">
                    <p className="price">{peso(p.price * line.qty)}</p>
                    <button type="button" className="text-btn" onClick={() => removeLine(idx)}>Remove</button>
                  </div>
                </li>
              );
            })
          ) : (
            <li className="bag-empty">
              <span className="be-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24"><path d="M5 8h14l-1 13H6L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>
              </span>
              <p className="be-title">Your bag is empty</p>
              <p className="be-text">Add a few basics. Pick your size once and every piece shows the one that fits.</p>
              <a href="#products" className="btn btn-solid btn-block" onClick={() => { setShopTab("new"); setBagOpen(false); }}>Shop new arrivals</a>
              {/* Shortcuts to each category */}
              <div className="be-cats">
                {[["top", "Tops"], ["bottom", "Bottoms"], ["outerwear", "Outerwear"]].map(([key, label]) => (
                  <a key={key} href="#products" onClick={() => { setShopTab(key); setBagOpen(false); }}>{label}</a>
                ))}
              </div>
            </li>
          )}
        </ul>
        <div className="drawer-foot" hidden={count === 0}>
          <div className="fit-total"><span>Subtotal</span><b>{peso(subtotal)}</b></div>
          <button type="button" className="btn btn-solid btn-block" disabled={count === 0} onClick={checkout}>
            {user ? "Checkout" : "Log in to checkout"}
          </button>
          <p className="drawer-note">Demo site: checkout isn't live.</p>
        </div>
      </aside>
    </>
  );
}
