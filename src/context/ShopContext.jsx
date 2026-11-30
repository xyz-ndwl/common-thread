/* =========================================================
   SHOP CONTEXT — account, bag, search, dialogs and toast.
   Shoppers can add to the bag without logging in (guest bag).
   Login is only needed at checkout; the guest bag is then merged into the account's bag.
   ========================================================= */
import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { findProduct } from "../data/products.js";
import * as Auth from "../lib/auth.js";
import { read, write } from "../lib/storage.js";

export const FREE_SHIP = 2500; // free shipping at this subtotal or more

const GUEST = "guest";
const bagKey = (user) => `commonthread-bag:${user ? user.email : GUEST}`;
function loadBag(user) {
  const saved = read(bagKey(user), []);
  return Array.isArray(saved) ? saved.filter((i) => findProduct(i.id)) : [];
}
// Merge two bags (same product + size + color = add to qty)
function mergeBags(into, from) {
  const out = into.map((i) => ({ ...i }));
  for (const g of from) {
    const same = out.find((i) => i.id === g.id && i.size === g.size && i.color === g.color);
    if (same) same.qty += g.qty;
    else out.push({ ...g });
  }
  return out;
}

const ShopContext = createContext(null);

export function ShopProvider({ children }) {
  const [user, setUser] = useState(Auth.currentUser);
  const userRef = useRef(user); // keeps the user current inside older functions
  const [bag, setBag] = useState(() => loadBag(user));
  const [bagOpen, setBagOpen] = useState(false);
  const [auth, setAuth] = useState({ open: false, tab: "login", reason: "" });
  const pending = useRef(null); // action to run after login (e.g. checkout)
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

  const applyUser = useCallback((u) => {
    userRef.current = u;
    setUser(u);
    if (u) {
      // just logged in: merge the guest bag into the account's bag
      const guest = loadBag(null);
      const merged = mergeBags(loadBag(u), guest);
      write(bagKey(u), merged);
      write(bagKey(null), null);
      setBag(merged);
    } else {
      setBag(loadBag(null));
    }
  }, []);

  /* ---------- Bag ---------- */
  // Bag of the current user (or guest), always re-read so it's correct right after login
  const updateBag = useCallback((fn) => {
    const u = userRef.current;
    const next = fn(loadBag(u).map((i) => ({ ...i })));
    write(bagKey(u), next);
    setBag(next);
  }, []);

  /* ---------- Auth ---------- */
  const openAuth = useCallback(({ tab = "login", reason = "" } = {}) => setAuth({ open: true, tab, reason }), []);
  const closeAuth = useCallback(() => {
    pending.current = null; // login cancelled: drop the pending action
    setAuth((a) => ({ ...a, open: false }));
  }, []);

  // Run `action` if logged in; otherwise log in first, then continue
  const requireAuth = useCallback((reason, action) => {
    if (userRef.current) return action();
    pending.current = action;
    openAuth({ tab: "login", reason });
  }, [openAuth]);

  const finishAuth = useCallback((u) => {
    const next = pending.current;
    pending.current = null;
    applyUser(u);
    setAuth((a) => ({ ...a, open: false }));
    toast(`Hi, ${u.name}!`);
    next?.();
  }, [applyUser, toast]);

  const value = useMemo(() => ({
    user, bag, bagOpen, auth, infoKey, search, toastState, shopTab, quick,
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
    // Checkout: the only step that needs a login (demo, no real payment)
    checkout: () => requireAuth("Log in or create an account to check out.", () => toast("Demo site: checkout isn't live.")),
    changeQty: (index, delta) =>
      updateBag((lines) => {
        lines[index].qty += delta;
        if (lines[index].qty < 1) lines.splice(index, 1);
        return lines;
      }),
    removeLine: (index) => updateBag((lines) => (lines.splice(index, 1), lines)),
    openAuth, closeAuth,
    setAuthTab: (tab) => setAuth((a) => ({ ...a, tab })),
    logIn: async (form) => finishAuth(await Auth.login(form)),
    signUp: async (form) => finishAuth(await Auth.signup(form)),
    logOut: () => { Auth.logout(); applyUser(null); setAuth((a) => ({ ...a, open: false })); },
    openInfo: setInfoKey,
    closeInfo: () => setInfoKey(null),
    openSearch: (showAll = false) => setSearch({ open: true, showAll }),
    closeSearch: () => setSearch({ open: false, showAll: false }),
  }), [user, bag, bagOpen, auth, infoKey, search, toastState, shopTab, quick, toast, requireAuth, updateBag, openAuth, closeAuth, finishAuth, applyUser]);

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export const useShop = () => useContext(ShopContext);
