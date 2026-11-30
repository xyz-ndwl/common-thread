/* =========================================================
   WHEEL PICKER — pick a number by scrolling up and down (like on a phone).
   - Mouse wheel / trackpad / swipe: scroll the list; the centered item is selected.
   - Arrow buttons and ArrowUp / ArrowDown keys: one step.
   - Always within min and max, so there are no invalid values.
   Props:
     value      : selected number, or null (none yet)
     min, max   : range
     rest       : centered number before a value is picked (shown faded)
     emptyLabel : when set: the first item, meaning "none" (e.g. "Auto")
     onChange   : (number | null) => void
     row        : height of each number (px); one number is visible per row
   ========================================================= */
import { useEffect, useMemo, useRef } from "react";

export default function WheelPicker({ value, min, max, rest, emptyLabel, unit, label, onChange, row: ROW = 46 }) {
  const list = useMemo(() => {
    const nums = [];
    for (let n = min; n <= max; n++) nums.push(n);
    return emptyLabel ? [null, ...nums] : nums;
  }, [min, max, emptyLabel]);

  const box = useRef(null);
  const userMoved = useRef(false); // whether the scroll came from the user (not from code)
  const settle = useRef(0);

  const indexOf = (v) => {
    if (v == null) return emptyLabel ? 0 : list.indexOf(rest);
    return Math.max(0, list.indexOf(v));
  };
  const shown = value == null && !emptyLabel ? rest : value; // the centered item
  const unset = value == null && !emptyLabel;

  // When the value changes from outside (e.g. Clear, or switching Women/Men), move the list
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const top = indexOf(value) * ROW;
    if (Math.abs(el.scrollTop - top) > 2) {
      userMoved.current = false;
      el.scrollTop = top;
    }
  }, [value, list, rest]); // eslint-disable-line react-hooks/exhaustive-deps

  function commitFromScroll() {
    const el = box.current;
    if (!el || !userMoved.current) return;
    const i = Math.min(list.length - 1, Math.max(0, Math.round(el.scrollTop / ROW)));
    const v = list[i];
    if (v !== value) onChange(v);
  }
  function onScroll() {
    clearTimeout(settle.current);
    settle.current = setTimeout(commitFromScroll, 110); // wait for the scroll to stop
  }
  const markUser = () => { userMoved.current = true; };

  function step(dir) {
    const i = Math.min(list.length - 1, Math.max(0, indexOf(value) + dir));
    // first press with nothing picked: select the centered item;
    // down from "Auto": jump to the typical value (rest), not the minimum
    const v = unset || (value == null && emptyLabel && dir > 0 && rest != null) ? rest : list[i];
    onChange(v);
  }
  function onKey(e) {
    if (e.key === "ArrowUp") { e.preventDefault(); step(-1); }
    else if (e.key === "ArrowDown") { e.preventDefault(); step(1); }
    else if (e.key === "Home") { e.preventDefault(); onChange(list[0]); }
    else if (e.key === "End") { e.preventDefault(); onChange(list[list.length - 1]); }
  }

  const current = shown == null ? emptyLabel : `${shown} ${unit}`;

  return (
    <div className={`wheel${unset ? " is-unset" : ""}`} style={{ "--row": `${ROW}px` }}>
      <span className="wheel-label" aria-hidden="true">{label}</span>
      <div
        ref={box}
        className="wheel-list"
        role="spinbutton"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={shown ?? undefined}
        aria-valuetext={unset ? "Not set" : current}
        onScroll={onScroll}
        onWheel={markUser}
        onTouchStart={markUser}
        onPointerDown={markUser}
        onKeyDown={onKey}
      >
        {list.map((n, i) => (
          <div
            key={n ?? "empty"}
            className={`wheel-item${n === shown ? " is-on" : ""}`}
            onClick={() => { userMoved.current = true; box.current.scrollTo({ top: i * ROW, behavior: "smooth" }); onChange(n); }}
          >
            {n == null ? emptyLabel : <>{n}<small className="wheel-unit">{unit}</small></>}
          </div>
        ))}
      </div>
      <span className="wheel-steps">
        <button type="button" className="wheel-step" aria-label={`${label}: less`} tabIndex={-1} onClick={() => step(-1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6" /></svg>
        </button>
        <button type="button" className="wheel-step" aria-label={`${label}: more`} tabIndex={-1} onClick={() => step(1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
        </button>
      </span>
    </div>
  );
}
