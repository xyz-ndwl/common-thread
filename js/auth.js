const Auth = (() => {
  const USERS_KEY = "fitform-users";
  const SESSION_KEY = "fitform-session";
  const listeners = [];
  let pending = null;

  const el = (id) => document.getElementById(id);

  function read(key, fallback) {
    try {
      const v = JSON.parse(localStorage.getItem(key));
      return v ?? fallback;
    } catch {
      return fallback;
    }
  }
  function write(key, value) {
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(value));
    } catch {
    }
  }

  const users = () => read(USERS_KEY, {});
  const normEmail = (e) => String(e || "").trim().toLowerCase();

  async function hash(password, salt) {
    const text = `${salt}:${password}`;
    if (window.crypto?.subtle) {
      const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
      return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
    }
    let h = 5381;
    for (const ch of text) h = (h * 33) ^ ch.charCodeAt(0);
    return "x" + (h >>> 0).toString(16);
  }
  function newSalt() {
    if (window.crypto?.getRandomValues) {
      return [...crypto.getRandomValues(new Uint8Array(12))].map((b) => b.toString(16).padStart(2, "0")).join("");
    }
    return Math.random().toString(16).slice(2);
  }

  function user() {
    const email = read(SESSION_KEY, null);
    const u = email && users()[email];
    return u ? { email, name: u.name } : null;
  }
  function setSession(email) {
    write(SESSION_KEY, email);
    listeners.forEach((fn) => fn(user()));
  }
  function onChange(fn) {
    listeners.push(fn);
  }

  async function signup({ name, email, password }) {
    name = String(name || "").trim();
    email = normEmail(email);
    if (!name) throw new Error("Please enter your name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Please enter a valid email.");
    if (String(password || "").length < 8) throw new Error("Password must be at least 8 characters.");
    const all = users();
    if (all[email]) throw new Error("An account with this email already exists. Log in instead.");
    const salt = newSalt();
    all[email] = { name, salt, hash: await hash(password, salt), created: Date.now() };
    write(USERS_KEY, all);
    setSession(email);
  }

  async function login({ email, password }) {
    email = normEmail(email);
    const u = users()[email];
    if (!u || (await hash(String(password || ""), u.salt)) !== u.hash) {
      throw new Error("Wrong email or password.");
    }
    setSession(email);
  }

  function logout() {
    write(SESSION_KEY, null);
    listeners.forEach((fn) => fn(null));
  }

  function showTab(tab) {
    el("loginForm").hidden = tab !== "login";
    el("signupForm").hidden = tab !== "signup";
    document.querySelectorAll(".auth-tabs [data-auth-tab]").forEach((b) => {
      const on = b.dataset.authTab === tab;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-selected", String(on));
    });
    el("authTitle").textContent = tab === "login" ? "Log in" : "Create account";
    document.querySelectorAll("#authDialog [data-error]").forEach((p) => (p.hidden = true));
    const first = (tab === "login" ? el("loginForm") : el("signupForm")).querySelector("input");
    setTimeout(() => first?.focus(), 0);
  }

  function open({ tab = "login", reason = "" } = {}) {
    const u = user();
    el("authForms").hidden = !!u;
    el("authProfile").hidden = !u;
    el("authReason").hidden = !reason || !!u;
    el("authReason").textContent = reason;
    if (u) {
      el("authTitle").textContent = "Account";
      el("profileName").textContent = u.name;
      el("profileEmail").textContent = u.email;
    } else {
      showTab(tab);
    }
    const dlg = el("authDialog");
    if (!dlg.open) dlg.showModal();
  }

  function close() {
    const dlg = el("authDialog");
    if (dlg.open) dlg.close();
  }

  function require(reason, action) {
    if (user()) return action();
    pending = action;
    open({ tab: "login", reason });
  }

  async function handleSubmit(form, fn) {
    const err = form.querySelector("[data-error]");
    const btn = form.querySelector('button[type="submit"]');
    err.hidden = true;
    btn.disabled = true;
    try {
      await fn(Object.fromEntries(new FormData(form)));
      const next = pending;
      pending = null;
      form.reset();
      close();
      next?.();
    } catch (e) {
      err.textContent = e.message;
      err.hidden = false;
    } finally {
      btn.disabled = false;
    }
  }

  function bind() {
    const dlg = el("authDialog");
    el("authClose").addEventListener("click", close);
    dlg.addEventListener("click", (e) => {
      if (e.target === dlg) close();
    });
    dlg.addEventListener("close", () => {
      pending = null;
    });
    dlg.addEventListener("click", (e) => {
      const tab = e.target.closest("[data-auth-tab]");
      if (tab) showTab(tab.dataset.authTab);
    });
    el("loginForm").addEventListener("submit", (e) => {
      e.preventDefault();
      handleSubmit(e.target, login);
    });
    el("signupForm").addEventListener("submit", (e) => {
      e.preventDefault();
      handleSubmit(e.target, signup);
    });
    el("logoutBtn").addEventListener("click", () => {
      logout();
      close();
    });
  }

  return { user, onChange, open, close, require, logout, bind };
})();
