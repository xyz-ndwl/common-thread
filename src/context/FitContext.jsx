/* =========================================================
   FIT CONTEXT — everything about sizing and the Fitting Room:
   measurements (height, weight, bust/chest), the selected outfit, and the size of each piece.
   Saved in the browser, so it survives a refresh.
   ========================================================= */
import { createContext, useContext, useEffect, useMemo, useReducer } from "react";
import { findOutfit } from "../data/products.js";
import { estimate, recommend, verdict } from "../lib/fit.js";
import { read, write } from "../lib/storage.js";

const FIT_KEY = "commonthread-fit";

// Measurement fields. Bust/chest is optional: estimated when blank.
export const FIELDS = [
  { key: "height", label: "Height", unit: "cm", min: 140, max: 210 },
  { key: "weight", label: "Weight", unit: "kg", min: 35, max: 160 },
  { key: "bust", label: "Bust / chest", unit: "cm", min: 65, max: 160, optional: true },
];

export const DEFAULT_BODY = { type: "masc", height: null, weight: null, bust: null };

function initialState() {
  // On every page load: Men, with no outfit selected, so the 3D shows the base body.
  // Only the measurements (height, weight, bust) and chosen sizes are remembered.
  const state = { body: { ...DEFAULT_BODY }, outfitId: null, manualSize: {}, failed3d: [], sizeOpen: false };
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
      // new measurements: reset every piece to its suggested size
      return { ...state, body: { ...state.body, [action.key]: action.value }, manualSize: {} };
    case "clear":
      return { ...state, body: { ...DEFAULT_BODY, type: state.body.type }, manualSize: {} };
    case "outfit":
      return { ...state, outfitId: action.id };
    case "sizeOpen":
      return { ...state, sizeOpen: action.open };
    case "size":
      return { ...state, manualSize: { ...state.manualSize, [action.id]: action.size } };
    case "failed3d":
      return state.failed3d.includes(action.url) ? state : { ...state, failed3d: [...state.failed3d, action.url] };
    default:
      return state;
  }
}

// Full measurements for the fit engine. null when height or weight is missing.
function measuresFor(body) {
  if (!body.height || !body.weight) return null;
  const est = estimate(body.type === "fem" ? "fem" : "masc", body.height, body.weight);
  return {
    height: body.height, weight: body.weight,
    chest: body.bust || est.chest, waist: est.waist, hips: est.hips,
    estChest: est.chest,
  };
}

const FitContext = createContext(null);

export function FitProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);

  useEffect(() => {
    const { body, manualSize } = state;
    write(FIT_KEY, { body, manualSize });
  }, [state]);

  const value = useMemo(() => {
    const measures = measuresFor(state.body);
    const outfit = state.outfitId ? findOutfit(state.outfitId) : null;

    // Suggested size for a product (needs height and weight)
    const recFor = (p) => (measures && p.idealEase ? recommend(p, measures) : null);
    // Size to use: the shopper's pick, or the suggested one
    const sizeFor = (p) => state.manualSize[p.id] || recFor(p);
    // Fit verdict (Tight / Regular / Relaxed / Oversized) for that size
    const verdictFor = (p, size) => (size && measures ? verdict(p, size, measures) : null);

    return {
      ...state, measures, outfit, recFor, sizeFor, verdictFor,
      setBody: (key, value) => dispatch({ type: "body", key, value }),
      clearBody: () => dispatch({ type: "clear" }),
      selectOutfit: (id) => dispatch({ type: "outfit", id }),
      // Go to the size form above The Shop (no pop-up) and focus the height.
      // scroll = false: only open the form (e.g. "Edit" inside the size bar)
      openSize: (scroll = true) => {
        dispatch({ type: "sizeOpen", open: true });
        // setTimeout (not requestAnimationFrame) so it also works in a background tab
        setTimeout(() => {
          const bar = document.getElementById("sizeBar");
          if (!bar) return;
          if (scroll) {
            // the form sits at the top of the screen, followed by the products
            const top = bar.getBoundingClientRect().top + window.scrollY - 96;
            window.scrollTo({ top, behavior: "smooth" });
            // Fallback: if the smooth scroll was interrupted, jump straight there
            setTimeout(() => {
              if (Math.abs(bar.getBoundingClientRect().top - 96) > 40) window.scrollTo({ top: bar.getBoundingClientRect().top + window.scrollY - 96, behavior: "instant" });
            }, 1200);
          }
          bar.querySelector("input")?.focus({ preventScroll: true });
        }, 0);
      },
      closeSize: () => dispatch({ type: "sizeOpen", open: false }),
      chooseSize: (id, size) => dispatch({ type: "size", id, size }),
      markFailed3d: (url) => dispatch({ type: "failed3d", url }),
    };
  }, [state]);

  return <FitContext.Provider value={value}>{children}</FitContext.Provider>;
}

export const useFit = () => useContext(FitContext);
