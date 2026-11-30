import { useState } from "react";
import { BASE_MODELS } from "../../data/products.js";
import { useFit } from "../../context/FitContext.jsx";
import Viewer3D from "./Viewer3D.jsx";

const glbFor = (m, type) => (!m ? null : typeof m === "string" ? m : m[type] || null);

export default function Stage() {
  const { outfit, body, failed3d, markFailed3d } = useFit();
  const [resetKey, setResetKey] = useState(0);

  const ok = (u) => u && !failed3d.includes(u);
  const lookGlb = outfit ? glbFor(outfit.model3d, body.type) : null;
  const base = glbFor(BASE_MODELS, body.type);
  const showLook = ok(lookGlb);
  const url = showLook ? lookGlb : ok(base) ? base : null;
  const pending = outfit && !showLook;

  return (
    <div className="fit-stage">
      <div className="stage-3d">
        <Viewer3D url={url} resetKey={resetKey} onError={markFailed3d} />
        {pending && (
          <div className="stage-soon" role="status">
            <b>3D coming soon</b>
            <span>{outfit.name} isn't ready in 3D yet. Your sizes below still work.</span>
          </div>
        )}
        <div className="stage-info">
          <div className="si-text">
            <span className="si-kind">{showLook ? "3D · drag to rotate" : outfit ? "Base body · look coming soon" : "3D · drag to rotate"}</span>
            <b>{outfit ? outfit.name : "Pick a look to try it on"}</b>
          </div>
          {url && <button type="button" className="si-reset" onClick={() => setResetKey((k) => k + 1)}>Reset view</button>}
        </div>
      </div>
    </div>
  );
}
