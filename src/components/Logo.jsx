import { BRAND } from "../brand.js";

// Logo mark: a circle (button / spool) with a thread running through it
export function LogoMark({ className = "logo-mark" }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true" style={{ fill: "none" }}>
      <circle cx="16" cy="16" r="12.5" stroke="currentColor" strokeWidth="2.6" />
      <path d="M5.5 19.5c4-7.5 8 4.5 12-2.5s6.5-6 9.5-4" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

export default function Logo() {
  return (
    <a href="#top" className="logo" aria-label={`${BRAND.name} home`}>
      <LogoMark />
      <span>{BRAND.name}</span>
    </a>
  );
}
