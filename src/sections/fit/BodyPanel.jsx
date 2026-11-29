import { SLIDERS, useFit } from "../../context/FitContext.jsx";

const TYPES = [["masc", "Masculine"], ["fem", "Feminine"]];

export default function BodyPanel() {
  const { body, setBody, setBodyType, resetBody } = useFit();
  const bmi = body.weight / (body.height / 100) ** 2;

  return (
    <div className="fit-panel">
      <p className="panel-step"><b>01</b> Your body</p>
      <h3 className="fit-title">Build <br />your body</h3>
      <div className="seg" role="group" aria-label="Body type">
        {TYPES.map(([key, label]) => (
          <button key={key} type="button" className={body.type === key ? "is-on" : undefined} onClick={() => setBodyType(key)}>
            {label}
          </button>
        ))}
      </div>
      <div className="sliders">
        {SLIDERS.map((s) => (
          <label className="slider" key={s.key}>
            <span className="slider-top"><span>{s.label}</span><output>{body[s.key]} {s.unit}</output></span>
            <input
              type="range"
              min={s.min}
              max={s.max}
              value={body[s.key]}
              style={{ "--p": `${((body[s.key] - s.min) / (s.max - s.min)) * 100}%` }}
              onChange={(e) => setBody(s.key, Number(e.target.value))}
            />
          </label>
        ))}
      </div>
      <div className="fit-meta">
        <span>BMI <b>{bmi.toFixed(1)}</b></span>
        <button type="button" className="text-btn" onClick={resetBody}>Reset</button>
      </div>
      <p className="hint">Chest, waist and hips follow your height and weight. Fine-tune them if you know your measurements.</p>
    </div>
  );
}
