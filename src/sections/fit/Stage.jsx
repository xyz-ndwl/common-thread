import { useState } from "react";
import { BASE_MODELS, OUTFITS, has3d } from "../../data/products.js";
import { useFit } from "../../context/FitContext.jsx";
import Viewer3D from "./Viewer3D.jsx";

const FITS = [["fem", "Women"], ["masc", "Men"]];
const pad = (n) => String(n).padStart(2, "0");

export default function Stage() {
  const { outfit, body, setBody, selectOutfit, failed3d, markFailed3d } = useFit();
  const [resetKey, setResetKey] = useState(0);

  const ok = (u) => u && !failed3d.includes(u);
  const lookGlb = outfit && has3d(outfit, body.type) ? outfit.model3d[body.type] : null;
  const base = BASE_MODELS[body.type];
  const showLook = ok(lookGlb);
  const url = showLook ? lookGlb : ok(base) ? base : null;

  const other = body.type === "fem" ? "masc" : "fem";
  const pending = outfit && !showLook;
  const canSwitch = pending && has3d(outfit, other);

  const idx = outfit ? OUTFITS.indexOf(outfit) : -1;
  const go = (dir) => selectOutfit(OUTFITS[(idx + dir + OUTFITS.length) % OUTFITS.length].id);

  return (
    <div className="fit-stage">
      <div className="stage-3d">
        {outfit && <span className="stage-word" aria-hidden="true">{outfit.name}</span>}
        <Viewer3D url={url} resetKey={resetKey} onError={markFailed3d} />

        <div className="stage-top">
          <div className="stage-fit" role="group" aria-label="Fit">
            {FITS.map(([key, label]) => (
              <button key={key} type="button" className={body.type === key ? "is-on" : undefined} aria-pressed={body.type === key} onClick={() => setBody("type", key)}>
                {label}
              </button>
            ))}
          </div>
          <span className={`stage-badge${showLook ? " is-3d" : ""}`}>
            {showLook ? "3D · drag to rotate" : outfit ? "Base body" : "Base body · pick a look"}
          </span>
        </div>

        {pending && (
          <div className="stage-soon" role="status">
            <b>3D coming soon</b>
            <span>{outfit.name} isn't in 3D for {body.type === "fem" ? "Women" : "Men"} yet. Your sizes still work.</span>
            {canSwitch && (
              <button type="button" onClick={() => setBody("type", other)}>See it on {other === "fem" ? "Women" : "Men"}</button>
            )}
          </div>
        )}

        {outfit && (
          <>
            <button type="button" className="stage-nav is-prev" aria-label="Previous look" onClick={() => go(-1)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
            </button>
            <button type="button" className="stage-nav is-next" aria-label="Next look" onClick={() => go(1)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
            </button>
          </>
        )}

        <div className="stage-info">
          <div className="si-text">
            <span className="si-kind">{outfit ? `Look ${pad(idx + 1)} / ${pad(OUTFITS.length)}` : "Fitting room"}</span>
            <b>{outfit ? outfit.name : "Pick a look to try it on"}</b>
          </div>
          {url && <button type="button" className="si-reset" onClick={() => setResetKey((k) => k + 1)}>Reset view</button>}
        </div>
      </div>
    </div>
  );
}
