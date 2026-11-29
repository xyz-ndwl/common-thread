import { useEffect, useState } from "react";
import { FIELDS, useFit } from "../../context/FitContext.jsx";

const TYPES = [["fem", "Women"], ["masc", "Men"]];

function MeasureField({ field, value, placeholder, onCommit }) {
  const [text, setText] = useState(value ?? "");
  useEffect(() => { setText(value ?? ""); }, [value]);

  const num = Number(text);
  const empty = text === "";
  const bad = !empty && (!Number.isFinite(num) || num < field.min || num > field.max);

  function change(e) {
    const t = e.target.value;
    setText(t);
    const n = Number(t);
    if (t === "") onCommit(null);
    else if (Number.isFinite(n) && n >= field.min && n <= field.max) onCommit(Math.round(n));
  }

  return (
    <label className={`measure${bad ? " is-bad" : ""}`}>
      <span className="measure-label">
        {field.label} {field.optional && <small>optional</small>}
      </span>
      <span className="measure-input">
        <input
          type="number"
          inputMode="numeric"
          min={field.min}
          max={field.max}
          placeholder={placeholder}
          value={text}
          onChange={change}
          aria-invalid={bad}
        />
        <span className="measure-unit">{field.unit}</span>
      </span>
      {bad && <span className="measure-error">Enter {field.min}–{field.max} {field.unit}</span>}
    </label>
  );
}

export default function Measurements() {
  const { body, measures, setBody, clearBody } = useFit();
  const placeholders = { height: "e.g. 165", weight: "e.g. 58", bust: measures ? `about ${measures.estChest}` : "e.g. 86" };

  return (
    <div className="fit-panel">
      <p className="panel-step"><b>01</b> Your measurements</p>
      <h3 className="fit-title">Tell us <br />your size</h3>
      <div className="seg" role="group" aria-label="Fit">
        {TYPES.map(([key, label]) => (
          <button key={key} type="button" className={body.type === key ? "is-on" : undefined} aria-pressed={body.type === key} onClick={() => setBody("type", key)}>
            {label}
          </button>
        ))}
      </div>
      <div className="measure-form">
        {FIELDS.map((f) => (
          <MeasureField key={f.key} field={f} value={body[f.key]} placeholder={placeholders[f.key]} onCommit={(v) => setBody(f.key, v)} />
        ))}
      </div>
      <div className="fit-meta">
        <span>{measures ? (measures.bustEstimated ? `Bust / chest estimated: ${measures.estChest} cm` : "Using your bust / chest") : "Height and weight needed"}</span>
        <button type="button" className="text-btn" onClick={clearBody}>Clear</button>
      </div>
      <p className="hint">Don't know your bust or chest? Leave it blank and we'll estimate it from your height and weight.</p>
    </div>
  );
}
