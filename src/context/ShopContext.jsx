import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { findProduct } from "../data/products.js";
import * as Auth from "../lib/auth.js";
import { read, write } from "../lib/storage.js";

export const FREE_SHIP = 2500;

const bagKey = (email) => `commonthread-bag:${email}`;
function loadBag(user) {
  if (!user) return [];
  const saved = read(bagKey(user.email), []);
  return Array.isArray(saved) ? saved.filter((i) => findProduct(i.id)) : [];
}

const ShopContext = createContext(null);

export function ShopProvider({ children }) {
  const [user, setUser] = useState(Auth.currentUser);
  const userRef = useRef(user);
  const [bag, setBag] = useState(() => loadBag(user));
  const [bagOpen, setBagOpen] = useState(false);
  const [auth, setAuth] = useState({ open: false, tab: "login", reason: "" });
  const pending = useRef(null);
  const [infoKey, setInfoKey] = useState(null);
  const [search, setSearch] = useState({ open: false, showAll: false });
  const [shopTab, setShopTab] = useState("all");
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
    setBag(loadBag(u));
    if (!u) setBagOpen(false);
  }, []);

  const updateBag = useCallback((fn) => {
    const u = userRef.current;
    if (!u) return;
    const next = fn(loadBag(u).map((i) => ({ ...i })));
    write(bagKey(u.email), next);
    setBag(next);
  }, []);

  const openAuth = useCallback(({ tab = "login", reason = "" } = {}) => setAuth({ open: true, tab, reason }), []);
  const closeAuth = useCallback(() => {
    pending.current = null;
    setAuth((a) => ({ ...a, open: false }));
  }, []);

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
    user, bag, bagOpen, auth, infoKey, search, toastState, shopTab,
    toast, setShopTab,
    setBagOpen,
    openBag: () => requireAuth("Log in to see your bag.", () => setBagOpen(true)),
    addToBag: (entries, message) =>
      requireAuth("Log in or create an account to add pieces to your bag.", () => {
        updateBag((lines) => {
          for (const { id, size, color } of entries) {
            const c = color || findProduct(id).color;
            const line = lines.find((i) => i.id === id && i.size === size && (i.color || findProduct(id).color) === c);
            if (line) line.qty += 1;
            else lines.push({ id, size, color: c, qty: 1 });
          }
          return lines;
        });
        toast(message);
      }),
    changeQty: (index, delta) =>
      updateBag((lines) => {
        lines[index].qty += delta;
        if (lines[index].qty < 1) lines.splice(index, 1);
        return lines;
      }),
    removeLine: (index) => updateBag((lines) => (lines.splice(index, 1), lines)),
    openAuth, closeAuth, requireAuth,
    setAuthTab: (tab) => setAuth((a) => ({ ...a, tab })),
    logIn: async (form) => finishAuth(await Auth.login(form)),
    signUp: async (form) => finishAuth(await Auth.signup(form)),
    logOut: () => { Auth.logout(); applyUser(null); setAuth((a) => ({ ...a, open: false })); },
    openInfo: setInfoKey,
    closeInfo: () => setInfoKey(null),
    openSearch: (showAll = false) => setSearch({ open: true, showAll }),
    closeSearch: () => setSearch({ open: false, showAll: false }),
  }), [user, bag, bagOpen, auth, infoKey, search, toastState, shopTab, toast, requireAuth, updateBag, openAuth, closeAuth, finishAuth, applyUser]);

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export const useShop = () => useContext(ShopContext);
