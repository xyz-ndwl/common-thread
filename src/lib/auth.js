/* =========================================================
   AUTH — demo Log in / Sign up
   This project has no server, so accounts are saved
   in the browser (localStorage). Passwords are not stored as
   plain text, only as a salted SHA-256 hash. For demo and
   portfolio use only, not for a real store.
   ========================================================= */
import { read, write } from "./storage.js";

const USERS_KEY = "commonthread-users";
const SESSION_KEY = "commonthread-session";

const users = () => read(USERS_KEY, {});
const normEmail = (e) => String(e || "").trim().toLowerCase();

async function hash(password, salt) {
  const text = `${salt}:${password}`;
  if (window.crypto?.subtle) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  // Fallback when Web Crypto is unavailable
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

/* Who is logged in: { email, name } or null */
export function currentUser() {
  const email = read(SESSION_KEY, null);
  const u = email && users()[email];
  return u ? { email, name: u.name } : null;
}

export async function signup({ name, email, password }) {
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
  write(SESSION_KEY, email);
  return currentUser();
}

export async function login({ email, password }) {
  email = normEmail(email);
  const u = users()[email];
  if (!u || (await hash(String(password || ""), u.salt)) !== u.hash) {
    throw new Error("Wrong email or password.");
  }
  write(SESSION_KEY, email);
  return currentUser();
}

export function logout() {
  write(SESSION_KEY, null);
}
