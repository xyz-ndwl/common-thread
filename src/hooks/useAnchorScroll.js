import { useEffect } from "react";

// In-page links (#shop, #fit, ...): always jump to the section, even when the same link is clicked again.
// Includes a second check that corrects the position if the scroll stops in the wrong place.
export function useAnchorScroll() {
  useEffect(() => {
    const onClick = (e) => {
      const a = e.target.closest?.('a[href^="#"]');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const id = a.getAttribute("href").slice(1);
      const target = id && document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      if (location.hash !== `#${id}`) history.pushState(null, "", `#${id}`);
      landOn(target);
    };
    // Second check: if the scroll stopped in the wrong place (e.g. interrupted), correct it
    const landOn = (target) => {
      const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
      let lastY = -1, still = 0, tries = 0;
      // if the user scrolls (wheel, touch, keyboard), leave it alone
      const stop = () => { clearInterval(timer); USER_EVENTS.forEach((ev) => window.removeEventListener(ev, stop)); };
      const USER_EVENTS = ["wheel", "touchstart", "keydown", "mousedown"];
      const timer = setInterval(() => {
        tries += 1;
        still = Math.abs(window.scrollY - lastY) < 1 ? still + 1 : 0;
        lastY = window.scrollY;
        if (still < 3 && tries < 30) return; // still moving
        stop();
        const off = target.getBoundingClientRect().top - (pad + margin);
        const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
        // jump instantly (not smooth) so nothing can interrupt it
        if (Math.abs(off) > 4 && !atBottom) window.scrollTo({ top: window.scrollY + off, behavior: "instant" });
      }, 100);
      USER_EVENTS.forEach((ev) => window.addEventListener(ev, stop, { passive: true }));
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
}
