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

const initials = (name) => name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();

export default function Header() {
  const { user, bag, bagOpen, search, openSearch, closeSearch, openAuth, openBag } = useShop();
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
        <button
          className={`icon-btn account-btn${user ? " is-in" : ""}`}
          aria-label={user ? `Account: ${user.name}` : "Log in or sign up"}
          onClick={() => openAuth()}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5" /></svg>
          <span className="account-initials" hidden={!user}>{user ? initials(user.name) : ""}</span>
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
