import { FIELDS, useFit } from "../context/FitContext.jsx";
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
  const { body, measures, setBody } = useFit();
  const base = REST[body.type === "fem" ? "fem" : "masc"];
  const rest = { ...base, bust: measures?.estChest ?? (body.type === "fem" ? 86 : 95) };

  return (
    <div className={`size-form ${className}`.trim()}>
      <div className="seg" role="group" aria-label="Fit">
        {TYPES.map(([key, label]) => (
          <button key={key} type="button" className={body.type === key ? "is-on" : undefined} aria-pressed={body.type === key} onClick={() => setBody("type", key)}>
            {label}
          </button>
        ))}
      </div>
      {FIELDS.map((f) => (
        <WheelPicker
          key={f.key}
          label={f.key === "bust" ? "Chest" : f.label}
          value={body[f.key]}
          min={f.min}
          max={f.max}
          unit={f.unit}
          rest={rest[f.key]}
          emptyLabel={f.optional ? "Auto" : undefined}
          onChange={(v) => setBody(f.key, v)}
          row={28}
        />
      ))}
    </div>
  );
}
