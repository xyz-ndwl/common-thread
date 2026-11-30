/* =========================================================
   SIZE FORM — the shopper's measurements: Women/Men, height, weight and (optional) bust/chest.
   Numbers are picked by scrolling up and down (WheelPicker), so there are no invalid values.
   Chest: a number in cm, or "Auto" (estimated from height and weight).
   Measurements are shared across the site (FitContext): Shop, quick view and Fitting Room.
   ========================================================= */
import { FIELDS, useFit } from "../context/FitContext.jsx";
import WheelPicker from "./WheelPicker.jsx";

const TYPES = [["fem", "Women"], ["masc", "Men"]];

// Typical measurements: where the wheel rests before a value is picked
const REST = {
  fem: { height: 160, weight: 55 },
  masc: { height: 172, weight: 68 },
};

// Short summary of the measurements, e.g. "Men · 172 cm · 68 kg"
export function sizeSummary(body, measures) {
  if (!measures) return "";
  const type = body.type === "fem" ? "Women" : "Men";
  return `${type} · ${measures.height} cm · ${measures.weight} kg`;
}

export default function SizeForm({ className = "" }) {
  const { body, measures, setBody } = useFit();
  const base = REST[body.type === "fem" ? "fem" : "masc"];
  // chest: from "Auto", jump to the estimated chest (not the minimum)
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
      {/* Height, weight and chest in cm / kg. Chest is optional: "Auto" = estimate */}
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
