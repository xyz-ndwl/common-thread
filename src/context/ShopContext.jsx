/* =========================================================
   SHOP CONTEXT — bag, checkout, search, dialogs and toast.
   There are no accounts: shoppers check out as guests. The bag is saved in the browser.
   ========================================================= */
import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { findProduct } from "../data/products.js";
import { read, write } from "../lib/storage.js";

const BAG_KEY = "commonthread-bag:guest";
function loadBag() {
  const saved = read(BAG_KEY, []);
  return Array.isArray(saved) ? saved.filter((i) => findProduct(i.id)) : [];
}

// Clear data left by the old demo login
["commonthread-users", "commonthread-session"].forEach((k) => write(k, null));

const ShopContext = createContext(null);

export function ShopProvider({ children }) {
  const [bag, setBag] = useState(loadBag);
  const [bagOpen, setBagOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [infoKey, setInfoKey] = useState(null);
  const [search, setSearch] = useState({ open: false, showAll: false });
  const [shopTab, setShopTab] = useState("all"); // Shop tab: all, new, top, bottom, outerwear
  const [quick, setQuick] = useState(null); // quick view: { id, color }
  const [toastState, setToastState] = useState({ message: "", on: false, id: 0 });
  const toastTimer = useRef(0);

  const toast = useCallback((message) => {
    clearTimeout(toastTimer.current);
    setToastState((t) => ({ message, on: true, id: t.id + 1 }));
    toastTimer.current = setTimeout(() => setToastState((t) => ({ ...t, on: false })), 2200);
  }, []);

  // The bag is always re-read first, so another tab's changes aren't lost
  const updateBag = useCallback((fn) => {
    const next = fn(loadBag().map((i) => ({ ...i })));
    write(BAG_KEY, next);
    setBag(next);
  }, []);

  const value = useMemo(() => ({
    bag, bagOpen, checkoutOpen, infoKey, search, toastState, shopTab, quick,
    toast, setShopTab,
    openQuick: (id, color) => setQuick({ id, color }),
    closeQuick: () => setQuick(null),
    setBagOpen,
    openBag: () => setBagOpen(true),
    addToBag: (entries, message) => {
      updateBag((lines) => {
        for (const { id, size, color } of entries) {
          // one line per product + size + color
          const c = color || findProduct(id).color;
          const line = lines.find((i) => i.id === id && i.size === size && (i.color || findProduct(id).color) === c);
          if (line) line.qty += 1;
          else lines.push({ id, size, color: c, qty: 1 });
        }
        return lines;
      });
      toast(message);
    },
    // Guest checkout (demo: no real payment)
    checkout: () => { setBagOpen(false); setCheckoutOpen(true); },
    closeCheckout: () => setCheckoutOpen(false),
    clearBag: () => updateBag(() => []),
    changeQty: (index, delta) =>
      updateBag((lines) => {
        lines[index].qty += delta;
        if (lines[index].qty < 1) lines.splice(index, 1);
        return lines;
      }),
    removeLine: (index) => updateBag((lines) => (lines.splice(index, 1), lines)),
    openInfo: setInfoKey,
    closeInfo: () => setInfoKey(null),
    openSearch: (showAll = false) => setSearch({ open: true, showAll }),
    closeSearch: () => setSearch({ open: false, showAll: false }),
  }), [bag, bagOpen, checkoutOpen, infoKey, search, toastState, shopTab, quick, toast, updateBag]);

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export const useShop = () => useContext(ShopContext);
