import { useState } from "react";
import { useFit } from "../context/FitContext.jsx";
import { useShop } from "../context/ShopContext.jsx";
import SizeForm, { sizeSummary } from "../components/SizeForm.jsx";

const Ruler = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h18v6H3z" /><path d="M7 9v3M11 9v4M15 9v3M19 9v4" /></svg>
);

export default function SizeBar() {
  const { body, measures, sizeOpen, openSize, closeSize, clearBody } = useFit();
  const { toast } = useShop();
  const [open, setOpen] = useState(!measures);
  const showForm = open || sizeOpen || !measures;

  function save() {
    if (!measures) return toast("Enter your height and weight first.");
    setOpen(false);
    closeSize();
    toast("Done. Every piece now shows your size.");
  }

  if (!showForm) {
    return (
      <div className="size-bar is-set" id="sizeBar">
        <p className="sb-sum">
          <span className="sb-icon"><Ruler /></span>
          <span>Your size: <b>{sizeSummary(body, measures)}</b><small>Every piece below shows the size that fits you.</small></span>
        </p>
        <div className="sb-links">
          <button type="button" className="sb-link" onClick={() => openSize(false)}>Edit</button>
          <button type="button" className="sb-link" onClick={() => { setOpen(true); clearBody(); }}>Clear</button>
        </div>
      </div>
    );
  }

  return (
    <form className="size-bar is-open" id="sizeBar" onSubmit={(e) => { e.preventDefault(); save(); }}>
      <div className="sb-head">
        <span className="sb-icon"><Ruler /></span>
        <div>
          <b>Your size</b>
          <span>Scroll or tap ▲▼ to set. We'll show your size on every piece.</span>
        </div>
      </div>
      <SizeForm className="sb-form" />
      <button type="submit" className="sb-save">Show my sizes <span aria-hidden="true">→</span></button>
    </form>
  );
}
