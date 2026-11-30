import { useEffect, useId, useState } from "react";
import { FIELDS, useFit } from "../context/FitContext.jsx";

const TYPES = [["fem", "Women"], ["masc", "Men"]];

export function sizeSummary(body, measures) {
  if (!measures) return "";
  const type = body.type === "fem" ? "Women" : "Men";
  return `${type} · ${measures.height} cm · ${measures.weight} kg`;
}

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

export default function SizeForm({ className = "" }) {
  const { body, measures, setBody } = useFit();
  const fitLabel = useId();
  const placeholders = { height: "e.g. 165", weight: "e.g. 58", bust: measures ? `about ${measures.estChest}` : "e.g. 86" };

  return (
    <div className={`size-form ${className}`.trim()}>
      <div className="measure measure-fit">
        <span className="measure-label" id={fitLabel}>Fit</span>
        <div className="seg" role="group" aria-labelledby={fitLabel}>
          {TYPES.map(([key, label]) => (
            <button key={key} type="button" className={body.type === key ? "is-on" : undefined} aria-pressed={body.type === key} onClick={() => setBody("type", key)}>
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="measure-form">
        {FIELDS.map((f) => (
          <MeasureField key={f.key} field={f} value={body[f.key]} placeholder={placeholders[f.key]} onCommit={(v) => setBody(f.key, v)} />
        ))}
      </div>
    </div>
  );
}
