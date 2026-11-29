import { useState } from "react";
import { useFit } from "../../context/FitContext.jsx";
import { verdict } from "../../lib/fit.js";
import RealFit from "./RealFit.jsx";
import Viewer3D from "./Viewer3D.jsx";

const VIEWS = [["3d", "3D"], ["real", "Real fit"]];

export default function Stage() {
  const { activeItem: it, view, setView, body, failed3d, markFailed3d } = useFit();
  const [resetKey, setResetKey] = useState(0);

  const m = it?.product.model3d;
  const glb = m ? (typeof m === "string" ? m : m[body.type] || m.masc || m.fem) : null;
  const url = it && view === "3d" && glb && !failed3d.includes(glb) ? glb : null;
  const v = it && verdict(it.product, it.size, body);
  const real = view === "real";

  return (
    <div className={`fit-stage${real ? " is-real" : ""}`}>
      <div className="stage-3d" hidden={real}>
        <Viewer3D url={url} resetKey={resetKey} onError={markFailed3d} />
        <figure className="stage-photo" hidden={!it || !!url}>
          {it && <img src={it.product.cardSrc} alt={`${it.product.name}, ${it.product.color}`} />}
        </figure>
        <div className="stage-empty" hidden={!!it}>
          <b>Pick a piece</b>
          <span>Run a fit check and get your size.</span>
        </div>
        {it && (
          <div className="stage-info">
            <div className="si-text">
              <span className="si-kind">{url ? "3D · drag to rotate" : "Photo · 3D coming soon"}</span>
              <b>{it.product.name}</b>
            </div>
            <div className="si-size">
              <span className={`badge badge-${v.key}`}>{v.label}</span>
              <span className="si-yours"><small>Your size</small><b>{it.size}</b></span>
            </div>
            {url && <button type="button" className="si-reset" onClick={() => setResetKey((k) => k + 1)}>Reset view</button>}
          </div>
        )}
      </div>

      {real && <RealFit />}

      <div className="view-toggle" role="group" aria-label="View">
        {VIEWS.map(([key, label]) => (
          <button key={key} type="button" className={view === key ? "is-on" : undefined} aria-pressed={view === key} onClick={() => setView(key)}>
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
