import { useEffect, useMemo, useRef } from "react";

export default function WheelPicker({ value, min, max, rest, emptyLabel, unit, label, onChange, row: ROW = 46, options, extra }) {
  const list = useMemo(() => {
    if (options) return options.map((o) => o.value);
    const nums = [];
    for (let n = min; n <= max; n++) nums.push(n);
    return emptyLabel ? [null, ...nums] : nums;
  }, [min, max, emptyLabel, options]);
  const wordOf = (v) => options?.find((o) => o.value === v)?.label;

  const box = useRef(null);
  const userMoved = useRef(false);
  const settle = useRef(0);

  const indexOf = (v) => {
    if (v == null) return emptyLabel ? 0 : list.indexOf(rest);
    return Math.max(0, list.indexOf(v));
  };
  const shown = value == null && !emptyLabel ? rest : value;
  const unset = value == null && !emptyLabel;

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const top = indexOf(value) * ROW;
    if (Math.abs(el.scrollTop - top) > 2) {
      userMoved.current = false;
      el.scrollTop = top;
    }
  }, [value, list, rest]);

  function commitFromScroll() {
    const el = box.current;
    if (!el || !userMoved.current) return;
    const i = Math.min(list.length - 1, Math.max(0, Math.round(el.scrollTop / ROW)));
    const v = list[i];
    if (v !== value) onChange(v);
  }
  function onScroll() {
    clearTimeout(settle.current);
    settle.current = setTimeout(commitFromScroll, 110);
  }
  const markUser = () => { userMoved.current = true; };

  function step(dir) {
    const i = Math.min(list.length - 1, Math.max(0, indexOf(value) + dir));
    const v = unset || (value == null && emptyLabel && dir > 0 && rest != null) ? rest : list[i];
    onChange(v);
  }
  function onKey(e) {
    if (e.key === "ArrowUp") { e.preventDefault(); step(-1); }
    else if (e.key === "ArrowDown") { e.preventDefault(); step(1); }
    else if (e.key === "Home") { e.preventDefault(); onChange(list[0]); }
    else if (e.key === "End") { e.preventDefault(); onChange(list[list.length - 1]); }
  }

  const current = options ? wordOf(shown) : shown == null ? emptyLabel : `${shown} ${unit}`;

  return (
    <div className={`wheel${unset ? " is-unset" : ""}${options ? " is-words" : ""}`} style={{ "--row": `${ROW}px` }}>
      <span className="wheel-label">
        <span aria-hidden="true">{label}</span>
        {extra}
      </span>
      <div
        ref={box}
        className="wheel-list"
        role="spinbutton"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={options ? undefined : min}
        aria-valuemax={options ? undefined : max}
        aria-valuenow={options ? undefined : shown ?? undefined}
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
            {options ? wordOf(n) : n == null ? emptyLabel : <>{n}<small className="wheel-unit">{unit}</small></>}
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
