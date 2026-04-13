const USERS_KEY = "registeredUsers";

function safeJsonParse(raw, fallback) {
  try {
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function toHex(bytes) {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function sha256Hex(text) {
  if (typeof window === "undefined") throw new Error("No window");
  if (!window.crypto?.subtle) throw new Error("WebCrypto unavailable");
  const data = new TextEncoder().encode(text);
  const digest = await window.crypto.subtle.digest("SHA-256", data);
  return toHex(new Uint8Array(digest));
}

function readUsersRaw() {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(USERS_KEY);
  const users = safeJsonParse(raw, []);
  return Array.isArray(users) ? users : [];
}

function writeUsers(users) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function hasAnyRegisteredUsers() {
  return readUsersRaw().length > 0;
}

export async function registerLocalUser(email, password) {
  const cleanedEmail = String(email || "").trim().toLowerCase();
  if (!cleanedEmail) throw new Error("Email required");
  if (!password) throw new Error("Password required");

  const users = readUsersRaw();
  if (users.some((u) => String(u.email || "").toLowerCase() === cleanedEmail)) {
    throw new Error("Email already registered");
  }

  try {
    const saltBytes = new Uint8Array(16);
    window.crypto.getRandomValues(saltBytes);
    const salt = toHex(saltBytes);
    const passwordHash = await sha256Hex(`${salt}:${password}`);
    writeUsers([...users, { email: cleanedEmail, salt, passwordHash }]);
  } catch {
    // Fallback for older browsers: store plaintext (demo-only).
    writeUsers([...users, { email: cleanedEmail, password }]);
  }

  return { email: cleanedEmail };
}

export async function verifyLocalUser(email, password) {
  const cleanedEmail = String(email || "").trim().toLowerCase();
  if (!cleanedEmail) throw new Error("Email required");
  if (!password) throw new Error("Password required");

  const users = readUsersRaw();
  const user = users.find(
    (u) => String(u.email || "").trim().toLowerCase() === cleanedEmail
  );
  if (!user) return { ok: false, reason: "not_found" };

  if (user.password != null) {
    return { ok: String(user.password) === String(password) };
  }

  if (!user.salt || !user.passwordHash) {
    return { ok: false };
  }

  try {
    const expected = String(user.passwordHash);
    const actual = await sha256Hex(`${String(user.salt)}:${password}`);
    return { ok: actual === expected };
  } catch {
    return { ok: false };
  }
}

