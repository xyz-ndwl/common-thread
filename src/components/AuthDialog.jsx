import { useEffect, useRef, useState } from "react";
import { BRAND } from "../brand.js";
import { useShop } from "../context/ShopContext.jsx";
import Modal from "./Modal.jsx";

// Login or signup form. Shows an error below the fields when something is wrong.
function AuthForm({ fields, submitLabel, onSubmit, footer }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const first = useRef(null);
  useEffect(() => { setTimeout(() => first.current?.focus(), 0); }, []);

  async function handle(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await onSubmit(Object.fromEntries(new FormData(e.currentTarget)));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="contact-form" noValidate onSubmit={handle}>
      {fields.map((f, i) => (
        <label key={f.name}>
          {f.label} {f.hint && <small>{f.hint}</small>}
          <input ref={i === 0 ? first : undefined} name={f.name} type={f.type || "text"} required autoComplete={f.auto} minLength={f.min} />
        </label>
      ))}
      <p className="form-error" hidden={!error}>{error}</p>
      <button type="submit" className="btn btn-solid btn-block" disabled={busy}>{submitLabel}</button>
      {footer}
    </form>
  );
}

export default function AuthDialog() {
  const { user, auth, closeAuth, setAuthTab, logIn, signUp, logOut, setBagOpen } = useShop();
  const tab = auth.tab;
  const title = user ? "Account" : tab === "login" ? "Log in" : "Create account";

  return (
    <Modal open={auth.open} onClose={closeAuth} title={title} className="info auth">
      {auth.reason && !user && <p className="auth-reason">{auth.reason}</p>}

      {user ? (
        <div>
          <p className="auth-hello">Hi, <b>{user.name}</b></p>
          <p className="muted">{user.email}</p>
          <div className="auth-actions">
            <button type="button" className="btn btn-solid btn-block" onClick={() => { closeAuth(); setBagOpen(true); }}>View bag</button>
            <button type="button" className="btn btn-outline btn-block" onClick={logOut}>Log out</button>
          </div>
        </div>
      ) : (
        <div>
          <div className="seg auth-tabs" role="tablist" aria-label="Log in or sign up">
            {[["login", "Log in"], ["signup", "Sign up"]].map(([key, label]) => (
              <button key={key} type="button" role="tab" className={tab === key ? "is-on" : undefined} aria-selected={tab === key} onClick={() => setAuthTab(key)}>
                {label}
              </button>
            ))}
          </div>
          {tab === "login" ? (
            <AuthForm
              key="login"
              fields={[
                { name: "email", label: "Email", type: "email", auto: "email" },
                { name: "password", label: "Password", type: "password", auto: "current-password" },
              ]}
              submitLabel="Log in"
              onSubmit={logIn}
              footer={<p className="auth-switch">New to {BRAND.name}? <button type="button" className="text-btn" onClick={() => setAuthTab("signup")}>Create an account</button></p>}
            />
          ) : (
            <AuthForm
              key="signup"
              fields={[
                { name: "name", label: "Name", auto: "name" },
                { name: "email", label: "Email", type: "email", auto: "email" },
                { name: "password", label: "Password", hint: "(at least 8 characters)", type: "password", auto: "new-password", min: 8 },
              ]}
              submitLabel="Create account"
              onSubmit={signUp}
              footer={<p className="auth-switch">Already have an account? <button type="button" className="text-btn" onClick={() => setAuthTab("login")}>Log in</button></p>}
            />
          )}
        </div>
      )}

      <p className="auth-note">Demo login: accounts are saved only in this browser.</p>
    </Modal>
  );
}
