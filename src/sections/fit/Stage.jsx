import { useState } from "react";
import { useFit } from "../../context/FitContext.jsx";
import Viewer3D from "./Viewer3D.jsx";

export default function Stage() {
  const { product, body, size, result, failed3d, markFailed3d } = useFit();
  const [resetKey, setResetKey] = useState(0);

  const m = product.model3d;
  const glb = m ? (typeof m === "string" ? m : m[body.type] || m.fem || m.masc) : null;
  const url = glb && !failed3d.includes(glb) ? glb : null;

  return (
    <div className="fit-stage">
      <div className="stage-3d">
        <Viewer3D url={url} resetKey={resetKey} onError={markFailed3d} />
        <figure className="stage-photo" hidden={!!url}>
          <img src={product.cardSrc} alt={`${product.name}, ${product.color}`} />
        </figure>
        <div className="stage-info">
          <div className="si-text">
            <span className="si-kind">{url ? "3D · drag to rotate" : "Photo · 3D coming soon"}</span>
            <b>{product.name}</b>
          </div>
          <div className="si-size">
            {result && <span className={`badge badge-${result.key}`}>{result.label}</span>}
            <span className="si-yours"><small>Your size</small><b>{size || "—"}</b></span>
          </div>
          {url && <button type="button" className="si-reset" onClick={() => setResetKey((k) => k + 1)}>Reset view</button>}
        </div>
      </div>
    </div>
  );
}
