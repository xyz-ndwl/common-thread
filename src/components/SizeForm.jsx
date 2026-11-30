import { BUILDS, FIELDS, useFit } from "../context/FitContext.jsx";
import WheelPicker from "./WheelPicker.jsx";

const TYPES = [["fem", "Women"], ["masc", "Men"]];

const REST = {
  fem: { height: 160, weight: 55 },
  masc: { height: 172, weight: 68 },
};

export function sizeSummary(body, measures) {
  if (!measures) return "";
  const type = body.type === "fem" ? "Women" : "Men";
  return `${type} · ${measures.height} cm · ${measures.weight} kg`;
}

export default function SizeForm({ className = "" }) {
  const { body, setBody } = useFit();
  const rest = REST[body.type === "fem" ? "fem" : "masc"];

  return (
    <div className={`size-form ${className}`.trim()}>
      <div className="seg" role="group" aria-label="Fit">
        {TYPES.map(([key, label]) => (
          <button key={key} type="button" className={body.type === key ? "is-on" : undefined} aria-pressed={body.type === key} onClick={() => setBody("type", key)}>
            {label}
          </button>
        ))}
      </div>
      {FIELDS.filter((f) => f.key !== "bust").map((f) => (
        <WheelPicker
          key={f.key}
          label={f.label}
          value={body[f.key]}
          min={f.min}
          max={f.max}
          unit={f.unit}
          rest={rest[f.key]}
          onChange={(v) => setBody(f.key, v)}
          row={28}
        />
      ))}
      <WheelPicker label="Chest" value={body.build} options={BUILDS} onChange={(v) => setBody("build", v)} row={28} />
    </div>
  );
}
