/* Large footer name: the letters drop in when they enter the screen
   and jump when the cursor passes over them. */
import { useEffect, useRef } from "react";
import { BRAND } from "../brand.js";

const COLOR = "#1a1a1a"; // color when hit by the cursor
const REDUCED = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function Wordmark() {
  const mark = useRef(null);
  const chars = [...BRAND.name];

  useEffect(() => {
    const host = mark.current;
    const letters = [...host.querySelectorAll(".fm-letter")].map((el) => ({ el, y: 0, r: 0, vy: 0, vr: 0, timer: 0 }));
    const light = (L) => {
      L.el.classList.add("lit");
      clearTimeout(L.timer);
      L.timer = setTimeout(() => L.el.classList.remove("lit"), 1400);
    };
    const near = (L, x) => {
      const b = L.el.getBoundingClientRect();
      return { b, dist: Math.abs(x - (b.left + b.width / 2)) };
    };

    if (REDUCED) {
      const onMove = (e) => letters.forEach((L) => { const { b } = near(L, e.clientX); if (e.clientX >= b.left && e.clientX <= b.right) light(L); });
      host.addEventListener("pointermove", onMove);
      return () => host.removeEventListener("pointermove", onMove);
    }

    let running = false;
    const tick = () => {
      let moving = false;
      for (const L of letters) {
        // spring back into place with a slight bounce
        L.vy += -L.y * 0.075; L.vy *= 0.84; L.y += L.vy;
        L.vr += -L.r * 0.07; L.vr *= 0.82; L.r += L.vr;
        if (Math.abs(L.y) > 0.3 || Math.abs(L.vy) > 0.3 || Math.abs(L.r) > 0.2) moving = true;
        L.el.style.transform = `translateY(${L.y.toFixed(1)}px) rotate(${L.r.toFixed(1)}deg)`;
        L.el.style.opacity = (1 - Math.min(0.55, Math.abs(L.y) / 260)).toFixed(2);
      }
      if (moving) requestAnimationFrame(tick);
      else running = false;
    };
    const kick = () => { if (!running) { running = true; requestAnimationFrame(tick); } };

    const sparkle = (L) => {
      const box = L.el.getBoundingClientRect(), hb = host.getBoundingClientRect();
      for (let i = 0; i < 5; i++) {
        const p = document.createElement("span");
        p.className = "fm-spark";
        p.style.background = COLOR;
        p.style.left = `${box.left - hb.left + Math.random() * box.width}px`;
        p.style.top = `${box.top - hb.top + Math.random() * box.height * 0.4}px`;
        p.style.setProperty("--dx", `${(Math.random() - 0.5) * 70}px`);
        p.style.setProperty("--dy", `${-20 - Math.random() * 60}px`);
        host.append(p);
        setTimeout(() => p.remove(), 800);
      }
    };

    let lastX = null;
    const onMove = (e) => {
      const speed = lastX === null ? 0 : Math.min(40, Math.abs(e.clientX - lastX));
      lastX = e.clientX;
      for (const L of letters) {
        const { b, dist } = near(L, e.clientX);
        const reach = b.width * 0.9;
        if (dist > reach) continue;
        const f = 1 - dist / reach;
        const before = Math.abs(L.vy);
        if (f > 0.25) light(L);
        L.vy -= f * (4 + speed * 0.5);
        L.vr += (Math.random() - 0.5) * f * (10 + speed);
        if (before < 2 && f > 0.6) sparkle(L);
      }
      kick();
    };
    const onLeave = () => { lastX = null; };
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);

    // On entering the screen: the letters drop from above
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      letters.forEach((L, i) => {
        L.y = -160 - i * 26;
        L.r = (Math.random() - 0.5) * 50;
        L.el.style.transform = `translateY(${L.y}px) rotate(${L.r}deg)`;
      });
      kick();
    }, { threshold: 0.35 });
    io.observe(host);

    return () => {
      io.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <p className="footer-mark" aria-hidden="true" ref={mark} style={{ "--n": chars.length }}>
      {chars.map((ch, i) =>
        ch === " " ? <span key={i} className="fm-space" /> : <span key={i} className="fm-letter" style={{ "--c": COLOR }}>{ch}</span>
      )}
    </p>
  );
}
