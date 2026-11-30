/* =========================================================
   CHECKOUT — full-screen guest checkout on one page, then the receipt.
   Demo only: no payment details are asked for, and the form is cleared when the order is done.
   ========================================================= */
import { useEffect, useRef, useState } from "react";
import { findProduct, peso, thumbFor } from "../data/products.js";
import { EMPTY, FREE_SHIP, PAYMENT, REQUIRED, arrival, checkDetails, orderNumber, regionLabel, shippingFee } from "../lib/checkout.js";
import { useShop } from "../context/ShopContext.jsx";
import Logo from "./Logo.jsx";
import RegionSelect from "./RegionSelect.jsx";
import OrderConfirmed from "./OrderConfirmed.jsx";
import { CloseIcon } from "./Icons.jsx";

// Decorative squares that look like a code but can't be scanned
const BLOCKS = Array.from({ length: 169 }, (_, i) => Math.abs(Math.sin(i * 12.9898 + 4) * 43758.5453) % 1 < 0.52);
function DemoCode() {
  return (
    <svg className="co-code" viewBox="0 0 130 130" shapeRendering="crispEdges" aria-hidden="true">
      {BLOCKS.map((on, i) => on && <rect key={i} x={(i % 13) * 10} y={Math.floor(i / 13) * 10} width="10" height="10" />)}
      <rect className="co-code-tag" x="26" y="49" width="78" height="32" />
      <text x="65" y="71" textAnchor="middle">DEMO</text>
    </svg>
  );
}

export default function Checkout() {
  const { bag, checkoutOpen, closeCheckout, clearBag, openBag } = useShop();
  const dlg = useRef(null);
  const title = useRef(null);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [order, setOrder] = useState(null);

  const subtotal = bag.reduce((sum, l) => sum + findProduct(l.id).price * l.qty, 0);
  const fee = shippingFee(form.region, subtotal);

  useEffect(() => {
    if (checkoutOpen && !dlg.current.open) {
      setErrors({});
      setOrder(null);
      dlg.current.showModal();
      document.body.classList.add("no-scroll");
    }
    if (!checkoutOpen && dlg.current.open) dlg.current.close();
    if (!checkoutOpen) document.body.classList.remove("no-scroll");
  }, [checkoutOpen]);

  // The form and the receipt both start at the top with their heading announced
  useEffect(() => {
    if (!checkoutOpen) return;
    dlg.current.scrollTop = 0;
    title.current?.focus({ preventScroll: true });
  }, [order, checkoutOpen]);

  function close() {
    if (order) setForm(EMPTY);
    closeCheckout();
  }
  function type(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((x) => ({ ...x, [key]: undefined }));
  }
  function place(e) {
    e.preventDefault();
    const found = checkDetails(form);
    setErrors(found);
    const first = REQUIRED.find(([key]) => found[key]);
    if (first) return dlg.current.querySelector(`#co-${first[0]}`).focus();
    const now = new Date();
    setOrder({
      number: orderNumber(now),
      date: now.toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" }),
      arrival: arrival(form.region, now),
      lines: bag, subtotal, fee,
      name: form.first.trim(),
      region: regionLabel(form.region),
      address: form.address.trim(),
      pay: PAYMENT,
    });
    clearBag();
  }

  const error = (key) => errors[key] && <small id={`co-${key}-error`} className="co-error" role="alert">{errors[key]}</small>;
  const field = (key) => ({
    id: `co-${key}`,
    value: form[key],
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `co-${key}-error` : undefined,
    onChange: (e) => type(key, e.target.value),
  });
  const input = (key, label, props) => (
    <div className="co-field">
      <input type="text" placeholder={label} aria-label={label} {...props} {...field(key)} />
      {error(key)}
    </div>
  );

  return (
    <dialog className={`co${order ? " is-done" : ""}`} ref={dlg} aria-label="Checkout" onClose={close} onCancel={(e) => { e.preventDefault(); close(); }}>
      {checkoutOpen && (
        <>
          <header className="co-head">
            <Logo />
            <button type="button" className="icon-btn" aria-label="Close checkout" onClick={close}><CloseIcon /></button>
          </header>

          {order ? (
            <OrderConfirmed order={order} titleRef={title} onClose={close} />
          ) : (
            <form className="co-body" noValidate onSubmit={place}>
              <div className="co-main">
                <div className="co-top">
                  <h2 ref={title} tabIndex={-1}>Checkout</h2>
                  <p>Demo store: you can use made-up details. Nothing is sent or saved.</p>
                </div>

                <section>
                  <h3>Contact</h3>
                  {input("email", "Email", { type: "email", autoComplete: "email" })}
                </section>

                <section>
                  <h3>Delivery</h3>
                  <div className="co-grid">
                    {input("first", "First name", { autoComplete: "given-name" })}
                    {input("last", "Last name", { autoComplete: "family-name" })}
                    <div className="co-wide">{input("address", "Address (street, barangay, city)", { autoComplete: "street-address" })}</div>
                    <div className="co-field co-wide">
                      <RegionSelect
                        value={form.region} subtotal={subtotal} onChange={(key) => type("region", key)}
                        invalid={!!errors.region} describedBy={errors.region ? "co-region-error" : undefined}
                      />
                      {error("region")}
                    </div>
                    {input("phone", "Phone number", { type: "tel", autoComplete: "tel" })}
                    {input("postal", "Postal code (optional)", { inputMode: "numeric", autoComplete: "postal-code" })}
                    <div className="co-field co-wide">
                      <textarea rows="2" maxLength={200} placeholder="Order notes (optional): landmark or special instructions" aria-label="Order notes (optional)" {...field("notes")} />
                    </div>
                  </div>
                </section>

                <section>
                  <h3>Shipping</h3>
                  <p className="co-ship" aria-live="polite">
                    {fee === null ? (
                      <><b>Standard delivery</b><span>Select a region to see the fee and arrival date.</span></>
                    ) : (
                      <><b>Standard delivery to {regionLabel(form.region)}</b><span>Arrives {arrival(form.region)} · {fee ? peso(fee) : "Free"}</span></>
                    )}
                  </p>
                </section>

                <section>
                  <h3>Payment</h3>
                  <div className="co-paybox">
                    <b>{PAYMENT}</b>
                    <div>
                      <DemoCode />
                      <ol>
                        <li>In a real store, you'd scan and pay here</li>
                        <li>This one is a demo, so there's nothing to pay</li>
                        <li>Just press Place order</li>
                      </ol>
                    </div>
                  </div>
                </section>
              </div>

              <aside className="co-summary" aria-label="Order summary">
                <ul className="co-lines">
                  {bag.map((l) => {
                    const p = findProduct(l.id);
                    return (
                      <li key={`${l.id}-${l.size}-${l.color}`}>
                        <span className="co-thumb"><img src={thumbFor(p, l.color)} alt="" /><i>{l.qty}</i></span>
                        <span><b>{p.name}</b><small>{l.color || p.color} · Size {l.size}</small></span>
                        <span className="price">{peso(p.price * l.qty)}</span>
                      </li>
                    );
                  })}
                </ul>
                <dl className="co-sums">
                  <div><dt>Subtotal</dt><dd>{peso(subtotal)}</dd></div>
                  <div><dt>Shipping</dt><dd>{fee === null ? <em>{subtotal >= FREE_SHIP ? "Free" : "Select region"}</em> : fee ? peso(fee) : "Free"}</dd></div>
                  <div className="co-total"><dt>Total</dt><dd>{peso(subtotal + (fee || 0))}</dd></div>
                </dl>
                <button type="submit" className="btn btn-solid btn-block">Place order</button>
                <p className="co-demo">Demo: nothing is charged</p>
                <button type="button" className="text-btn" onClick={() => { closeCheckout(); openBag(); }}>Back to bag</button>
              </aside>
            </form>
          )}
        </>
      )}
    </dialog>
  );
}
