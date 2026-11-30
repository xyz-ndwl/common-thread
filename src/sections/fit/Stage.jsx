/* Fitting Room studio: the selected look in 3D (.glb), with its name in large type behind it.
   Before a pick, or when the look has no .glb for this fit: the base body. */
import { useState } from "react";
import { BASE_MODELS, has3d } from "../../data/products.js";
import { useFit } from "../../context/FitContext.jsx";
import Viewer3D from "./Viewer3D.jsx";

const FIT_NAME = { fem: "Women", masc: "Men" };

export default function Stage() {
  const { outfit, body, setBody, failed3d, markFailed3d } = useFit();
  const [resetKey, setResetKey] = useState(0);

  const ok = (u) => u && !failed3d.includes(u);
  const lookGlb = outfit?.model3d[body.type];
  const base = BASE_MODELS[body.type];
  const showLook = ok(lookGlb);
  const url = showLook ? lookGlb : ok(base) ? base : null;

  // No 3D for this fit: can it be shown on the other one?
  const other = body.type === "fem" ? "masc" : "fem";
  const pending = outfit && !showLook;

  return (
    <div className="fr-stage">
      {outfit && <span className="fr-word" aria-hidden="true">{outfit.name}</span>}
      <Viewer3D url={url} resetKey={resetKey} onError={markFailed3d} />
      {pending ? (
        <p className="fr-hint" role="status">
          {outfit.name} isn't in 3D for {FIT_NAME[body.type]} yet.
          {has3d(outfit, other) && <button type="button" onClick={() => setBody("type", other)}>See it on {FIT_NAME[other]}</button>}
        </p>
      ) : (
        <p className="fr-hint">Drag to rotate <button type="button" onClick={() => setResetKey((k) => k + 1)}>Reset</button></p>
      )}
    </div>
  );
}
