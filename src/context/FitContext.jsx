import { createContext, useContext, useEffect, useMemo, useReducer } from "react";
import { findProduct } from "../data/products.js";
import { estimate, recommend, verdict } from "../lib/fit.js";
import { read, write } from "../lib/storage.js";

const FIT_KEY = "commonthread-fit";

export const FIELDS = [
  { key: "height", label: "Height", unit: "cm", min: 140, max: 210 },
  { key: "weight", label: "Weight", unit: "kg", min: 35, max: 160 },
  { key: "bust", label: "Bust / chest", unit: "cm", min: 65, max: 160, optional: true },
];

export const DEFAULT_BODY = { type: "masc", height: null, weight: null, bust: null };

function initialState() {
  const state = { body: { ...DEFAULT_BODY }, selected: null, color: null, manualSize: {}, failed3d: [] };
  const saved = read(FIT_KEY, null);
  if (saved?.body) {
    const { height, weight, bust } = saved.body;
    state.body = { ...state.body, height: height ?? null, weight: weight ?? null, bust: bust ?? null };
  }
  if (saved?.manualSize) state.manualSize = saved.manualSize;
  return state;
}

function reducer(state, action) {
  switch (action.type) {
    case "body":
      return { ...state, body: { ...state.body, [action.key]: action.value }, manualSize: {} };
    case "clear":
      return { ...state, body: { ...DEFAULT_BODY, type: state.body.type }, manualSize: {} };
    case "select":
      return { ...state, selected: action.id, color: action.color || null };
    case "size":
      return { ...state, manualSize: { ...state.manualSize, [action.id]: action.size } };
    case "failed3d":
      return state.failed3d.includes(action.url) ? state : { ...state, failed3d: [...state.failed3d, action.url] };
    default:
      return state;
  }
}

function measuresFor(body) {
  if (!body.height || !body.weight) return null;
  const est = estimate(body.type === "fem" ? "fem" : "masc", body.height, body.weight);
  return {
    type: body.type, height: body.height, weight: body.weight,
    chest: body.bust || est.chest, waist: est.waist, hips: est.hips,
    bustEstimated: !body.bust, estChest: est.chest,
  };
}

const FitContext = createContext(null);

export function FitProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);

  useEffect(() => {
    const { body, selected, manualSize } = state;
    write(FIT_KEY, { body, selected, manualSize });
  }, [state]);

  const value = useMemo(() => {
    const measures = measuresFor(state.body);
    const product = state.selected ? findProduct(state.selected) : null;
    const colorName = product ? state.color || product.color : null;
    const sizes = product ? Object.keys(product.sizes) : [];
    const oneSize = sizes.length === 1;
    const rec = !product ? null : oneSize ? sizes[0] : measures && product.idealEase ? recommend(product, measures) : null;
    const size = product ? state.manualSize[product.id] || rec : null;
    const result = size && measures && !oneSize ? verdict(product, size, measures) : null;

    const sizeFor = (p) => {
      const s = Object.keys(p.sizes);
      if (s.length === 1) return s[0];
      return state.manualSize[p.id] || (measures && p.idealEase ? recommend(p, measures) : null);
    };

    return {
      ...state, measures, product, colorName, sizes, oneSize, rec, size, result, sizeFor,
      setBody: (key, value) => dispatch({ type: "body", key, value }),
      clearBody: () => dispatch({ type: "clear" }),
      select: (id, color) => dispatch({ type: "select", id, color }),
      chooseSize: (id, size) => dispatch({ type: "size", id, size }),
      markFailed3d: (url) => dispatch({ type: "failed3d", url }),
    };
  }, [state]);

  return <FitContext.Provider value={value}>{children}</FitContext.Provider>;
}

export const useFit = () => useContext(FitContext);
