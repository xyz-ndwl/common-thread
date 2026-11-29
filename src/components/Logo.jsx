import { BRAND } from "../brand.js";

export default function Logo() {
  return (
    <a href="#top" className="logo" aria-label={`${BRAND.name} home`}>
      <svg className="logo-mark" viewBox="94 36 102 98" aria-hidden="true">
        <path d="M150 40 L193 40 L169 62 L136 62 Q129 63 127 74 L110 74 Q113 50 150 40 Z" />
        <path d="M106 82 L166 82 L157 95 L129 95 L118 130 L99 130 L109 96 Q101 95 99 94 Z" />
      </svg>
      <span>{BRAND.name}</span>
    </a>
  );
}
