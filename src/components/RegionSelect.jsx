/* =========================================================
   REGION SELECT — dropdown showing each region's fee and delivery time.
   Keyboard: arrows, Home/End, first letter, Enter or Space to choose, Escape to close.
   ========================================================= */
import { useEffect, useRef, useState } from "react";
import { peso } from "../data/products.js";
import { FREE_SHIP, REGIONS } from "../lib/checkout.js";

const last = REGIONS.length - 1;

export default function RegionSelect({ value, subtotal, onChange, invalid, describedBy }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const box = useRef(null);
  const list = useRef(null);
  const chosen = REGIONS.find((r) => r.key === value);

  // Keep the whole list on screen when it opens
  useEffect(() => {
    if (open) list.current.scrollIntoView({ block: "nearest" });
  }, [open]);

  function show(i = Math.max(0, REGIONS.indexOf(chosen))) {
    setActive(i);
    setOpen(true);
  }
  function choose(i) {
    onChange(REGIONS[i].key);
    setOpen(false);
  }
  function onKeyDown(e) {
    const { key } = e;
    const letter = key.length === 1 ? REGIONS.findIndex((r) => r.label[0].toLowerCase() === key.toLowerCase()) : -1;
    if (key === "Escape" && open) setOpen(false);
    else if (key === "Enter" || key === " ") open ? choose(active) : show();
    else if (key === "ArrowDown") open ? setActive(Math.min(last, active + 1)) : show();
    else if (key === "ArrowUp") open ? setActive(Math.max(0, active - 1)) : show();
    else if (key === "Home") show(0);
    else if (key === "End") show(last);
    else if (letter >= 0) {
      // The same letter again moves to the next match (Metro Manila, Mindanao)
      const next = REGIONS.findIndex((r, i) => i > active && r.label[0] === REGIONS[letter].label[0]);
      show(open && next >= 0 ? next : letter);
    } else return;
    e.preventDefault();
  }

  return (
    <div className={`rs${open ? " is-open" : ""}`} ref={box} onBlur={(e) => { if (!box.current.contains(e.relatedTarget)) setOpen(false); }}>
      <button
        type="button" id="co-region" className={`rs-btn${chosen ? "" : " is-empty"}`}
        role="combobox" aria-label="Region" aria-haspopup="listbox" aria-expanded={open} aria-controls="co-regions" aria-required="true"
        aria-activedescendant={open ? `co-region-${REGIONS[active].key}` : undefined}
        aria-invalid={invalid ? true : undefined} aria-describedby={describedBy}
        onClick={() => (open ? setOpen(false) : show())} onKeyDown={onKeyDown}
      >
        <span>{chosen ? chosen.label : "Select region"}</span>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
      </button>
      <ul className="rs-list" id="co-regions" role="listbox" aria-label="Region" ref={list} hidden={!open}>
        {REGIONS.map((r, i) => (
          <li
            key={r.key} id={`co-region-${r.key}`} role="option" aria-selected={r === chosen}
            className={i === active ? "is-active" : undefined}
            onPointerMove={() => setActive(i)} onMouseDown={(e) => e.preventDefault()} onClick={() => choose(i)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">{r === chosen && <path d="M5 12.5 10 17 19 7" />}</svg>
            <b>{r.label}</b>
            <small>{r.days[0]}–{r.days[1]} working days</small>
            <span>{subtotal >= FREE_SHIP ? "Free" : peso(r.fee)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
