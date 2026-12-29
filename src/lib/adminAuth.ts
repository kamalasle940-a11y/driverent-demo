// Private Fleet Manager gate (client-side).
// NOTE: this is a browser-only lock for the localStorage fleet system — it keeps
// customers/public visitors out of /admin, but it is not server security.
// Real multi-device protection needs a login + database backend (next step).
// Passwords are never stored in plain text: only a salted SHA-256 hash is kept,
// in localStorage once the password is changed from the default.

const USERNAME = "admin";
const SALT = "infinity-fleet-admin-v1:";
// SHA-256(SALT + default password). Default password is handed to the owner
// privately by Muse — it is intentionally not written anywhere in the site.
const DEFAULT_HASH = "ad17b43ab47dd3512547bb1b51f45ccdd05c1d946569d1cd2cb2bf4a16f5b641";
const HASH_KEY = "infinity-admin-pass-hash-v2";
const SESSION_KEY = "infinity-admin-session-v1";
const SESSION_MS = 8 * 60 * 60 * 1000; // 8 hours

export async function hashPassword(password: string): Promise<string> {
  const data = new TextEncoder().encode(SALT + password);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

function storedHash(): string {
  try {
    const h = window.localStorage.getItem(HASH_KEY);
    return h && /^[0-9a-f]{64}$/.test(h) ? h : DEFAULT_HASH;
  } catch {
    return DEFAULT_HASH;
  }
}

/** True only for the correct username + password (default or changed). */
export async function verifyLogin(username: string, password: string): Promise<boolean> {
  if (username.trim().toLowerCase() !== USERNAME || !password) return false;
  return (await hashPassword(password)) === storedHash();
}

/** Change password: verifies current, then stores only the new hash. */
export async function changePassword(current: string, next: string): Promise<boolean> {
  if ((await hashPassword(current)) !== storedHash()) return false;
  window.localStorage.setItem(HASH_KEY, await hashPassword(next));
  return true;
}

export function startSession() {
  try {
    window.sessionStorage.setItem(
      SESSION_KEY,
      JSON.stringify({ user: USERNAME, expires: Date.now() + SESSION_MS }),
    );
  } catch { /* sessionStorage unavailable — login just won't persist */ }
}

export function hasSession(): boolean {
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) return false;
    const s = JSON.parse(raw) as { user?: string; expires?: number };
    if (s.user !== USERNAME || !s.expires || s.expires < Date.now()) {
      window.sessionStorage.removeItem(SESSION_KEY);
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function endSession() {
  try { window.sessionStorage.removeItem(SESSION_KEY); } catch { /* ignore */ }
}
