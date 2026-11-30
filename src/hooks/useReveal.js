import { useEffect } from "react";

// Parts that appear on scroll, and the delay (ms) between them
const GROUPS = [
  [".section-head", 0],
  [".cat-tile", 110],
  ["#shopGrid .card", 70],
  [".lb-strip", 0],
  [".fr", 0],
  [".why-statement, .why-grid li", 90],
  [".contact-info, .contact-card", 120],
  [".footer-brand, .footer-col", 80],
];

// Shop cards are delayed by their place in the row, so every row starts right away
const columns = (el) => (el.classList.contains("card") ? getComputedStyle(el.parentElement).gridTemplateColumns.split(" ").length : 6);

const REDUCED = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Uses an attribute (data-in) instead of a class, so React className updates don't remove it
export function useReveal() {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("anim");
    const all = GROUPS.flatMap(([sel, step]) =>
      [...document.querySelectorAll(sel)].map((el, i) => {
        el.setAttribute("data-reveal", "");
        el.style.setProperty("--d", `${(i % columns(el)) * step}ms`);
        return el;
      })
    );
    if (REDUCED || !("IntersectionObserver" in window)) {
      all.forEach((el) => el.setAttribute("data-in", ""));
      return;
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.setAttribute("data-in", "");
          io.unobserve(e.target);
        }),
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    all.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}
