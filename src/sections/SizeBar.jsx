/* =========================================================
   SIZE BAR — above the products in The Shop. Measurements are entered here (no pop-up).
   "Find your size" in the hero and the size links in the Fitting Room and quick view lead here.
   - no measurements yet / editing: the form
   - measurements set: summary + Edit / Clear
   ========================================================= */
import { useState } from "react";
import { useFit } from "../context/FitContext.jsx";
import { useShop } from "../context/ShopContext.jsx";
import { RulerIcon } from "../components/Icons.jsx";
import SizeForm, { sizeSummary } from "../components/SizeForm.jsx";

export default function SizeBar() {
  const { body, measures, sizeOpen, openSize, closeSize, clearBody } = useFit();
  const { toast } = useShop();
  // The form stays open until "Show my sizes" is pressed (it doesn't close while editing)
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
          <span className="sb-icon"><RulerIcon /></span>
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
        <span className="sb-icon"><RulerIcon /></span>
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
