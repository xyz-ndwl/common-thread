import { useEffect, useState } from "react";
import { useShop } from "../context/ShopContext.jsx";
import { useActiveSection } from "../hooks/useActiveSection.js";
import Logo from "./Logo.jsx";
import { SearchIcon } from "./Icons.jsx";

const LINKS = [
  // `also`: other sections this link covers (the products below the categories)
  { href: "#shop", label: "Shop", also: ["products"] },
  { href: "#fit", label: "Fitting Room" },
  { href: "#lookbook", label: "Lookbook" },
  { href: "#contact", label: "Contact" },
];

export default function Header() {
  const { bag, bagOpen, search, openSearch, closeSearch, openBag } = useShop();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const active = useActiveSection(LINKS.flatMap((l) => [l.href.slice(1), ...(l.also || [])]));
  const count = bag.reduce((n, i) => n + i.qty, 0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`site-header${scrolled ? " is-scrolled" : ""}`} id="siteHeader">
      <Logo />
      <nav className={`nav${menuOpen ? " is-open" : ""}`} id="nav" onClick={() => setMenuOpen(false)}>
        {LINKS.map((l) => {
          const on = active === l.href.slice(1) || !!l.also?.includes(active);
          return (
            <a key={l.href} href={l.href} className={on ? "is-active" : undefined} aria-current={on ? "true" : undefined}>
              {l.label}
            </a>
          );
        })}
      </nav>
      <div className="header-actions">
        <button
          className="icon-btn"
          aria-label="Search"
          aria-expanded={search.open}
          aria-controls="searchPanel"
          onClick={() => (search.open ? closeSearch() : openSearch())}
        >
          <SearchIcon />
        </button>
        <button className="icon-btn bag-btn" aria-label="Open bag" aria-expanded={bagOpen} aria-controls="bagDrawer" onClick={openBag}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1 13H6L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>
          <span className="bag-count" hidden={count === 0}>{count}</span>
        </button>
        <button className="icon-btn menu-btn" aria-label="Menu" aria-expanded={menuOpen} onClick={() => setMenuOpen((o) => !o)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h18M3 12h18M3 17h18" /></svg>
        </button>
      </div>
    </header>
  );
}
