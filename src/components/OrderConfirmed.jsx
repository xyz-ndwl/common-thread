/* =========================================================
   ORDER CONFIRMED — last step of checkout.
   Left: message, estimated arrival and order progress. Right: a printed receipt.
   ========================================================= */
import { useState } from "react";
import { findProduct, peso, thumbFor } from "../data/products.js";
import { BRAND } from "../brand.js";

const STAGES = ["Confirmed", "Packed", "Shipped", "Delivered"];

export default function OrderConfirmed({ order, titleRef, onClose }) {
  const [copied, setCopied] = useState(false);
  const pieces = order.lines.reduce((n, l) => n + l.qty, 0);

  async function copy() {
    try {
      await navigator.clipboard.writeText(order.number);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* the number stays visible, so it can be copied by hand */
    }
  }

  return (
    <div className="oc">
      <section className="oc-main">
        <span className="oc-check" aria-hidden="true"><svg viewBox="0 0 24 24"><path pathLength="1" d="M5 12.5 10 17 19 7" /></svg></span>
        <p className="oc-hi">Thanks, {order.name}.</p>
        <h2 ref={titleRef} tabIndex={-1}><span>Order</span><span>confirmed</span></h2>

        <div className="oc-facts">
          <div>
            <small>Order number</small>
            <b>{order.number}</b>
            <button type="button" className="text-btn" onClick={copy} aria-live="polite">{copied ? "Copied" : "Copy"}</button>
          </div>
          <div>
            <small>Estimated arrival</small>
            <b>{order.arrival}</b>
            <span>Standard delivery</span>
          </div>
          <div>
            <small>Deliver to</small>
            <b>{order.region}</b>
            <span>{order.address}</span>
          </div>
        </div>

        <ol className="oc-stages" aria-label="Order progress">
          {STAGES.map((s, i) => <li key={s} className={i === 0 ? "is-on" : undefined} aria-current={i === 0 ? "step" : undefined}>{s}</li>)}
        </ol>

        <div className="oc-actions">
          <button type="button" className="btn btn-solid" onClick={onClose}>Keep shopping</button>
          <p>Demo store: nothing was charged and nothing will ship.</p>
        </div>
      </section>

      <aside className="oc-side" aria-label="Receipt">
        <div className="oc-slot" aria-hidden="true" />
        <div className="oc-feed">
          <div className="oc-paper">
            <p className="oc-brand">{BRAND.name}</p>
            <p className="oc-meta"><span>{order.date}</span><span>{pieces} {pieces === 1 ? "piece" : "pieces"}</span></p>
            <ul>
              {order.lines.map((l) => {
                const p = findProduct(l.id);
                return (
                  <li key={`${l.id}-${l.size}-${l.color}`}>
                    <img src={thumbFor(p, l.color)} alt="" />
                    <span><b>{p.name}</b><small>{l.color || p.color} · {l.size} · ×{l.qty}</small></span>
                    <span>{peso(p.price * l.qty)}</span>
                  </li>
                );
              })}
            </ul>
            <dl>
              <div><dt>Subtotal</dt><dd>{peso(order.subtotal)}</dd></div>
              <div><dt>Shipping</dt><dd>{order.fee ? peso(order.fee) : "Free"}</dd></div>
              <div><dt>Payment</dt><dd>{order.pay}</dd></div>
              <div className="oc-total"><dt>Total</dt><dd>{peso(order.subtotal + order.fee)}</dd></div>
            </dl>
            <span className="barcode" aria-hidden="true" />
            <p className="oc-code">{order.number}</p>
          </div>
        </div>
      </aside>
    </div>
  );
}
