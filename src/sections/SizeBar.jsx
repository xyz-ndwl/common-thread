import { useFit } from "../context/FitContext.jsx";
import { sizeSummary } from "../components/SizeForm.jsx";

const Ruler = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h18v6H3z" /><path d="M7 9v3M11 9v4M15 9v3M19 9v4" /></svg>
);

export default function SizeBar() {
  const { body, measures, openSize, clearBody } = useFit();

  return (
    <div className={`size-bar${measures ? " is-set" : ""}`} id="sizeBar">
      <p className="sb-sum">
        <span className="sb-icon"><Ruler /></span>
        {measures ? (
          <span>Your size: <b>{sizeSummary(body, measures)}</b><small>Every piece below shows the size that fits you.</small></span>
        ) : (
          <span><b>See your size on every piece</b><small>Add your height and weight once. Takes 10 seconds.</small></span>
        )}
      </p>
      {measures ? (
        <div className="sb-links">
          <button type="button" className="sb-link" onClick={openSize}>Edit</button>
          <button type="button" className="sb-link" onClick={clearBody}>Clear</button>
        </div>
      ) : (
        <button type="button" className="sb-cta" onClick={openSize}>Add your size <span aria-hidden="true">→</span></button>
      )}
    </div>
  );
}
