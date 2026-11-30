/* =========================================================
   CONTACT
   Left: quick answers (Size guide, Shipping, FAQ) and contact details.
   Right: form. The placeholder changes with the topic; after sending, a thank-you replaces the form.
   ========================================================= */
import { useEffect, useRef, useState } from "react";
import { BRAND } from "../brand.js";
import { useShop } from "../context/ShopContext.jsx";
import { useFit } from "../context/FitContext.jsx";

const MAX = 600; // message length

// key = InfoDialog content
const ANSWERS = [
  { key: "sizes", title: "Size guide", text: "Every piece in cm" },
  { key: "shipping", title: "Shipping", text: "Delivery and returns" },
  { key: "faq", title: "FAQ", text: "Payment, care and more" },
];

const DETAILS = [
  { label: "Email", icon: <><rect x="3" y="5" width="18" height="14" /><path d="m3 7 9 6 9-6" /></>, value: <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a> },
  { label: "Hours", icon: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>, value: "Mon–Sat, 10 AM – 7 PM" },
  { label: "Location", icon: <><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></>, value: "Metro Manila, Philippines" },
  { label: "Instagram", icon: <><rect x="3.5" y="3.5" width="17" height="17" /><circle cx="12" cy="12" r="4" /><circle cx="17.2" cy="6.8" r="0.8" /></>, value: BRAND.instagram },
];

const TOPICS = [
  { name: "Sizing", hint: "Which piece are you looking at, and how do you like it to fit?" },
  { name: "Order", hint: "What's your order number, and what can we help with?" },
  { name: "Returns", hint: "Which piece would you like to return or exchange, and why?" },
  { name: "Other", hint: "What's on your mind?" },
];

function Thanks({ name, onAgain }) {
  const ref = useRef(null);
  useEffect(() => { ref.current?.focus({ preventScroll: true }); }, []);
  return (
    <div className="contact-card contact-thanks" role="status">
      <span className="ct-check" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg></span>
      <h3 ref={ref} tabIndex={-1}>Thanks, {name}.</h3>
      <p>This is a demo store, so your message wasn't sent anywhere.</p>
      <button type="button" className="ct-again" onClick={onAgain}>Write another message</button>
    </div>
  );
}

export default function Contact() {
  const { openInfo } = useShop();
  const { openSize } = useFit();
  const [topic, setTopic] = useState(TOPICS[0]);
  const [message, setMessage] = useState("");
  const [sentBy, setSentBy] = useState(null); // sender's name

  function send(e) {
    e.preventDefault();
    setSentBy(new FormData(e.currentTarget).get("name").trim().split(/\s+/)[0] || "friend");
    setMessage("");
  }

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
          <p className="contact-lede">Questions about sizing, an order or a return? Start with a quick answer, or send us a message.</p>

          <ul className="contact-answers">
            {ANSWERS.map((a) => (
              <li key={a.key}>
                <button type="button" onClick={() => openInfo(a.key)}>
                  <b>{a.title}</b>
                  <small>{a.text}</small>
                  <span aria-hidden="true">→</span>
                </button>
              </li>
            ))}
          </ul>

          <dl>
            {DETAILS.map((d) => (
              <div key={d.label}>
                <svg viewBox="0 0 24 24" aria-hidden="true">{d.icon}</svg>
                <dt>{d.label}</dt>
                <dd>{d.value}</dd>
              </div>
            ))}
          </dl>
          <p className="contact-demo">Demo store: these contact details are placeholders.</p>
        </div>

        {sentBy ? (
          <Thanks name={sentBy} onAgain={() => setSentBy(null)} />
        ) : (
          <form className="contact-card" onSubmit={send}>
            <h3>Send us a message</h3>

            <fieldset className="contact-topics">
              <legend>What's it about?</legend>
              <div>
                {TOPICS.map((t) => (
                  <label key={t.name}>
                    <input type="radio" name="topic" value={t.name} checked={t === topic} onChange={() => setTopic(t)} />
                    <span>{t.name}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="contact-row">
              <label>Name<input name="name" required autoComplete="name" placeholder="Jane Doe" /></label>
              <label>Email<input type="email" name="email" required autoComplete="email" placeholder="jane@example.com" /></label>
            </div>

            <label>
              <span className="contact-count">Message <small>{message.length} / {MAX}</small></span>
              <textarea name="message" rows="4" required maxLength={MAX} placeholder={topic.hint} value={message} onChange={(e) => setMessage(e.target.value)} />
            </label>

            <button type="submit" className="contact-send">Send message <span aria-hidden="true">→</span></button>

            <p className="contact-foot">
              {topic.name === "Sizing"
                ? <>Just need your size? <button type="button" onClick={() => openSize()}>Find it in 10 seconds</button></>
                : "We reply within one working day."}
            </p>
          </form>
        )}
      </div>
    </section>
  );
}
