import { useState } from "react";
import { BRAND } from "../brand.js";
import { useShop } from "../context/ShopContext.jsx";
import Logo from "./Logo.jsx";
import Wordmark from "./Wordmark.jsx";

export default function Footer() {
  const { openInfo } = useShop();
  const [subscribed, setSubscribed] = useState(false);
  const info = (key) => (e) => { e.preventDefault(); openInfo(key); };

  return (
    <footer className="footer" id="footer">
      <div className="footer-brand">
        <Logo />
        <p>{BRAND.name} is a streetwear label built on functional design, neutral tones and clothes that pass the fit check on the body you actually have.</p>
      </div>
      <div className="footer-col">
        <h4>Shop</h4>
        <a href="#new">New Arrivals</a>
        <a href="#lookbook">Lookbook</a>
        <a href="#fit">Fit Check</a>
      </div>
      <div className="footer-col">
        <h4>Customer Care</h4>
        <a href="#shipping" onClick={info("shipping")}>Shipping &amp; Returns</a>
        <a href="#size-guide" onClick={info("sizes")}>Size Guide</a>
        <a href="#faq" onClick={info("faq")}>FAQ</a>
        <a href="#contact">Contact us</a>
      </div>
      <form className="footer-col newsletter" onSubmit={(e) => { e.preventDefault(); setSubscribed(true); e.currentTarget.reset(); }}>
        <h4>Newsletter</h4>
        <p>Get updates on new drops and exclusive offers.</p>
        <div className="field">
          <input type="email" placeholder="Enter your email" aria-label="Email" required />
          <button type="submit" aria-label="Subscribe">→</button>
        </div>
        <p className="form-note" hidden={!subscribed}>Thanks, you're on the list.</p>
      </form>
      <Wordmark />
      <p className="copyright">© {BRAND.year} {BRAND.name}. All rights reserved.</p>
    </footer>
  );
}
