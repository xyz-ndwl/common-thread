import { useState } from "react";
import { BASE_MODELS, modelFor, photoFor } from "../../data/products.js";
import { useFit } from "../../context/FitContext.jsx";
import Viewer3D from "./Viewer3D.jsx";

const glbFor = (m, type) => (!m ? null : typeof m === "string" ? m : m[type] || null);

export default function Stage() {
  const { product, colorName, body, size, result, failed3d, markFailed3d } = useFit();
  const [resetKey, setResetKey] = useState(0);

  const glb = product ? glbFor(modelFor(product, colorName), body.type) : glbFor(BASE_MODELS, body.type);
  const url = glb && !failed3d.includes(glb) ? glb : null;

  return (
    <div className="fit-stage">
      <div className="stage-3d">
        <Viewer3D url={url} resetKey={resetKey} onError={markFailed3d} />
        <figure className="stage-photo" hidden={!product || !!url}>
          {product && <img src={photoFor(product, colorName)} alt={`${product.name}, ${colorName}`} />}
        </figure>
        <div className="stage-empty" hidden={!!product || !!url}>
          <b>Pick a piece</b>
          <span>See it in 3D and get your size.</span>
        </div>
        <div className="stage-info">
          <div className="si-text">
            <span className="si-kind">{url ? "3D · drag to rotate" : product ? "Photo · 3D coming soon" : "3D"}</span>
            <b>{product ? product.name : "Pick a piece to try it on"}</b>
          </div>
          {product && (
            <div className="si-size">
              {result && <span className={`badge badge-${result.key}`}>{result.label}</span>}
              <span className="si-yours"><small>Your size</small><b>{size || "—"}</b></span>
            </div>
          )}
          {url && <button type="button" className="si-reset" onClick={() => setResetKey((k) => k + 1)}>Reset view</button>}
        </div>
      </div>
    </div>
  );
}
