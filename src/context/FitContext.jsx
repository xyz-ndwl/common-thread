import { createContext, useContext, useEffect, useMemo, useReducer } from "react";
import { FIT_MODELS, PRODUCTS, findProduct } from "../data/products.js";
import { estimate, recommend } from "../lib/fit.js";
import { read, write } from "../lib/storage.js";

const FIT_KEY = "fitcheck-fit";
export const DEFAULT_BODY = { type: "masc", height: 170, weight: 65 };

export const SLIDERS = [
  { key: "height", label: "Height", unit: "cm", min: 145, max: 200 },
  { key: "weight", label: "Weight", unit: "kg", min: 40, max: 130 },
  { key: "chest", label: "Chest", unit: "cm", min: 70, max: 140 },
  { key: "waist", label: "Waist", unit: "cm", min: 55, max: 135 },
  { key: "hips", label: "Hips", unit: "cm", min: 75, max: 145 },
];

export const GROUPS = [
  { key: "top", label: "Tops" },
  { key: "bottom", label: "Bottoms" },
  { key: "head", label: "Headwear" },
];

const freshBody = (type = DEFAULT_BODY.type) => ({
  ...DEFAULT_BODY, type, ...estimate(type, DEFAULT_BODY.height, DEFAULT_BODY.weight),
});

function initialState() {
  const state = {
    body: freshBody(),
    outfit: { top: null, bottom: null, head: null },
    manualSize: {},
    model: null,
    view: "3d",
    active: null,
    failed3d: [],
  };
  const saved = read(FIT_KEY, null);
  if (saved?.body && SLIDERS.every((s) => Number.isFinite(saved.body[s.key]))) {
    state.body = { ...state.body, ...saved.body };
    if (saved.outfit) state.outfit = { ...state.outfit, ...saved.outfit };
    if (saved.manualSize) state.manualSize = saved.manualSize;
    if (FIT_MODELS.some((m) => m.id === saved.model)) state.model = saved.model;
    if (saved.view === "real") state.view = "real";
    if (saved.active && findProduct(saved.active)) state.active = saved.active;
  }
  for (const key of Object.keys(state.outfit)) {
    if (state.outfit[key] && !findProduct(state.outfit[key])) state.outfit[key] = null;
  }
  return state;
}

function reducer(state, action) {
  switch (action.type) {
    case "body": {
      const body = { ...state.body, [action.key]: action.value };
      if (action.key === "height" || action.key === "weight") Object.assign(body, estimate(body.type, body.height, body.weight));
      return { ...state, body, model: null };
    }
    case "bodyType": {
      const body = { ...state.body, type: action.value, ...estimate(action.value, state.body.height, state.body.weight) };
      return { ...state, body, model: null };
    }
    case "resetBody":
      return { ...state, body: freshBody(state.body.type), manualSize: {}, model: null };
    case "model":
      return { ...state, model: action.id };
    case "view":
      return { ...state, view: action.value === "real" ? "real" : "3d" };
    case "toggle": {
      const p = findProduct(action.id);
      const on = state.outfit[p.category] !== p.id;
      return { ...state, outfit: { ...state.outfit, [p.category]: on ? p.id : null }, active: on ? p.id : state.active };
    }
    case "wear": {
      const p = findProduct(action.id);
      return { ...state, outfit: { ...state.outfit, [p.category]: p.id }, active: p.id };
    }
    case "size":
      return { ...state, manualSize: { ...state.manualSize, [action.id]: action.size }, active: action.id };
    case "active":
      return { ...state, active: action.id };
    case "failed3d":
      return state.failed3d.includes(action.url) ? state : { ...state, failed3d: [...state.failed3d, action.url] };
    default:
      return state;
  }
}

const FitContext = createContext(null);

export function FitProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);

  useEffect(() => {
    const { body, outfit, manualSize, model, view, active } = state;
    write(FIT_KEY, { body, outfit, manualSize, model, view, active });
  }, [state]);

  const items = useMemo(
    () =>
      GROUPS.map((g) => state.outfit[g.key])
        .filter(Boolean)
        .map((id) => {
          const product = findProduct(id);
          const rec = recommend(product, state.body);
          return { product, size: state.manualSize[id] || rec, rec };
        }),
    [state.outfit, state.manualSize, state.body]
  );

  const activeItem = items.find((i) => i.product.id === state.active) || items[0] || null;

  const value = useMemo(() => {
    const actions = {
      setBody: (key, value) => dispatch({ type: "body", key, value }),
      setBodyType: (value) => dispatch({ type: "bodyType", value }),
      resetBody: () => dispatch({ type: "resetBody" }),
      pickModel: (id) => dispatch({ type: "model", id }),
      setView: (value) => dispatch({ type: "view", value }),
      togglePiece: (id) => dispatch({ type: "toggle", id }),
      wear: (id) => dispatch({ type: "wear", id }),
      chooseSize: (id, size) => dispatch({ type: "size", id, size }),
      setActive: (id) => dispatch({ type: "active", id }),
      markFailed3d: (url) => dispatch({ type: "failed3d", url }),
    };
    const sizeFor = (p) => {
      const sizes = Object.keys(p.sizes);
      if (sizes.length === 1) return sizes[0];
      return state.manualSize[p.id] || (p.idealEase ? recommend(p, state.body) : sizes[0]);
    };
    return { ...state, items, activeItem, sizeFor, ...actions };
  }, [state, items, activeItem]);

  return <FitContext.Provider value={value}>{children}</FitContext.Provider>;
}

export const useFit = () => useContext(FitContext);

export const piecesFor = (group) => PRODUCTS.filter((p) => p.category === group && p.fitSrc);
