import { useState } from "react";
import { BRAND } from "../brand.js";

const DETAILS = [
  { label: "Email", icon: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>, value: <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a> },
  { label: "Hours", icon: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>, value: <span>Mon–Sat, 10 AM – 7 PM</span> },
  { label: "Location", icon: <><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></>, value: <span>Metro Manila, Philippines</span> },
  { label: "Instagram", icon: <><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.2" cy="6.8" r="0.8" /></>, value: <span>{BRAND.instagram}</span> },
];

export default function Contact() {
  const [sent, setSent] = useState(false);
  return (
    <section className="section contact" id="contact">
      <div className="section-head">
        <div className="sec-title">
          <p className="sec-eyebrow">Get in touch</p>
          <h2>Contact</h2>
        </div>
      </div>
      <div className="contact-grid">
        <div className="contact-info">
          <p className="contact-lede">Questions about sizing, an order or a return? Send us a message and we'll reply within one working day.</p>
          <dl>
            {DETAILS.map((d) => (
              <div key={d.label}>
                <dt>{d.label}</dt>
                <dd><svg viewBox="0 0 24 24" aria-hidden="true">{d.icon}</svg>{d.value}</dd>
              </div>
            ))}
          </dl>
          <p className="contact-demo">Demo store: these contact details are placeholders.</p>
        </div>

        <form className="contact-card" onSubmit={(e) => { e.preventDefault(); setSent(true); e.currentTarget.reset(); }}>
          <div className="contact-card-head">
            <h3>Send us a message</h3>
            <span>All fields required</span>
          </div>
          <div className="form-row">
            <label>Name<input name="name" required autoComplete="name" placeholder="Jane Doe" /></label>
            <label>Email<input type="email" name="email" required autoComplete="email" placeholder="jane@example.com" /></label>
          </div>
          <label>Topic
            <span className="select-wrap">
              <select name="topic">
                <option>Sizing</option>
                <option>Order</option>
                <option>Returns &amp; exchanges</option>
                <option>Other</option>
              </select>
            </span>
          </label>
          <label>Message<textarea name="message" rows="4" required maxLength={600} placeholder="Type your message here..." /></label>
          <div className="contact-card-foot">
            <button type="submit" className="send-btn2">Send message <span aria-hidden="true">→</span></button>
            <small>We reply within one working day.</small>
          </div>
          <p className="form-note" hidden={!sent}>Thanks! This is a demo site, so the message wasn't sent anywhere.</p>
        </form>
      </div>
    </section>
  );
}
