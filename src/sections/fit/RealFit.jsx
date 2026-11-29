import { useEffect, useRef } from "react";
import { FIT_MODELS } from "../../data/products.js";
import { useFit } from "../../context/FitContext.jsx";
import { recommend } from "../../lib/fit.js";

const FAR_MATCH = 8;

const distance = (m, b) =>
  (Math.abs(m.height - b.height) + Math.abs(m.chest - b.chest) + Math.abs(m.waist - b.waist) + Math.abs(m.hips - b.hips)) / 4;

const modelSize = (m, p) => m.wears?.[p.id] || (p.idealEase ? recommend(p, m) : Object.keys(p.sizes)[0]);

function matchLabel(d) {
  if (d < 2.5) return "Very close to you";
  if (d < 5) return "Close to you";
  if (d < FAR_MATCH) return "Nearest to you";
  return "No close match yet";
}

function diff(you, them) {
  const d = Math.round(you - them);
  if (Math.abs(d) <= 1) return "same";
  return d > 0 ? `+${d}` : `−${-d}`;
}

export default function RealFit() {
  const { body: b, items, model, pickModel } = useFit();
  const lastSrc = useRef(null);

  const ranked = FIT_MODELS.filter((m) => m.type === b.type)
    .map((m) => ({ m, d: distance(m, b) }))
    .sort((a, z) => a.d - z.d);

  const best = ranked[0];
  const pick = ranked.find((r) => r.m.id === model) || best;
  const m = pick?.m;
  const src = m && (items.map((i) => m.photos?.[i.product.id]).find(Boolean) || m.photo);
  const same = src === lastSrc.current;
  useEffect(() => { lastSrc.current = src; });

  if (!m) return <div className="fit-real" />;
  const isBest = pick === best;
  const far = best.d >= FAR_MATCH;

  return (
    <div className="fit-real">
      <div className="model-view" aria-live="polite">
        <figure className="model-photo">
          <div className={`model-pic${m.cover ? " is-cover" : ""}${same ? " is-same" : ""}`} style={{ "--src": `url('${new URL(src, location.href).href}')` }}>
            <img src={src} alt={`${m.name}, ${m.height} cm, ${m.weight} kg`} style={{ objectPosition: m.focus || "center top" }} />
            <span className={`model-tag${isBest && !far ? " is-best" : ""}${isBest && far ? " is-far" : ""}`}>
              {isBest ? matchLabel(pick.d) : "Fit model"}
            </span>
          </div>
          <figcaption className="model-card">
            {far && <p className="model-far">No model is close to your size yet. Your sizes below still come from your own measurements.</p>}
            <div className="model-head">
              <b>{m.name}</b>
              <span>{m.height} cm · {m.weight} kg</span>
            </div>
            <div className="model-diff" aria-label={`You compared with ${m.name}, in cm`}>
              <span className="md-label">You vs {m.name}</span>
              <span><b>{diff(b.height, m.height)}</b>Height</span>
              <span><b>{diff(b.chest, m.chest)}</b>Chest</span>
              <span><b>{diff(b.waist, m.waist)}</b>Waist</span>
              <span><b>{diff(b.hips, m.hips)}</b>Hips</span>
            </div>
            {items.length ? (
              <ul className="model-wears">
                {items.map(({ product, size }) => {
                  const theirs = modelSize(m, product);
                  return (
                    <li key={product.id}>
                      <span className="mw-name">{product.name}</span>
                      <span className="mw-size"><small>{m.name}</small><b>{theirs}</b></span>
                      <span className={`mw-size mw-you${theirs === size ? "" : " is-diff"}`}><small>You</small><b>{size}</b></span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="model-empty">Pick a piece to see what size {m.name} wears.</p>
            )}
          </figcaption>
        </figure>
      </div>

      <div className="model-strip" role="group" aria-label="Choose a model">
        {ranked.map(({ m: x }) => (
          <button key={x.id} type="button" className={`model-thumb${x === m ? " is-on" : ""}`} aria-pressed={x === m} onClick={() => pickModel(x.id)}>
            <img src={x.photo} alt="" style={{ objectPosition: x.focus || "center top" }} />
            <span><b>{x.name}</b>{x.height} cm</span>
            {x === best.m && <i className="model-dot" title="Closest to you" />}
          </button>
        ))}
      </div>
    </div>
  );
}
