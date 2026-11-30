import { useEffect, useRef } from "react";
import { createViewer } from "../../lib/viewer3d.js";

// Shows an outfit's .glb. Three.js is not loaded until there is a url.
export default function Viewer3D({ url, resetKey, onError }) {
  const host = useRef(null);
  const viewer = useRef(null); // viewer Promise, so it's created only once

  useEffect(() => () => {
    viewer.current?.then((v) => v.dispose()).catch(() => {});
    viewer.current = null;
  }, []);

  useEffect(() => {
    if (!url) return;
    viewer.current ??= createViewer(host.current);
    viewer.current
      .then((v) => v.show(url))
      .then((ok) => { if (!ok) onError(url); })
      .catch(() => onError(url));
  }, [url]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (resetKey) viewer.current?.then((v) => v.reset());
  }, [resetKey]);

  return <div id="viewer3d" ref={host} hidden={!url} />;
}
