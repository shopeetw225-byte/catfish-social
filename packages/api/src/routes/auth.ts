import { Hono } from "hono";
import { getCookie, setCookie, deleteCookie } from "hono/cookie";
import type { Env } from "../index";
import {
  SESSION_COOKIE_NAME,
  createSession,
  deleteSession,
  getSessionUser,
} from "../middleware/session";

export const authRouter = new Hono<{ Bindings: Env }>();

const SESSION_MAX_AGE = 7 * 24 * 60 * 60; // 7 days in seconds

async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const derivedBits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" },
    keyMaterial,
    256
  );
  const saltHex = Array.from(salt)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  const hashHex = Array.from(new Uint8Array(derivedBits))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return `${saltHex}:${hashHex}`;
}

async function verifyPassword(
  password: string,
  stored: string
): Promise<boolean> {
  const parts = stored.split(":");
  if (parts.length !== 2) return false;
  const [saltHex, hashHex] = parts;
  const salt = new Uint8Array(
    (saltHex.match(/.{2}/g) ?? []).map((h) => parseInt(h, 16))
  );
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const derivedBits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" },
    keyMaterial,
    256
  );
  // Timing-safe comparison
  const computedBytes = new Uint8Array(derivedBits);
  const storedBytes = new Uint8Array(
    (hashHex.match(/.{2}/g) ?? []).map((h) => parseInt(h, 16))
  );
  if (computedBytes.length !== storedBytes.length) return false;
  let diff = 0;
  for (let i = 0; i < computedBytes.length; i++) {
    diff |= computedBytes[i] ^ storedBytes[i];
  }
  return diff === 0;
}

// POST /api/auth/register
authRouter.post("/register", async (c) => {
  let body: { email?: unknown; password?: unknown };
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "invalid JSON body" }, 400);
  }

  const { email, password } = body;
  if (
    !email ||
    typeof email !== "string" ||
    !email.includes("@") ||
    email.length > 254
  ) {
    return c.json({ error: "valid email is required" }, 400);
  }
  if (!password || typeof password !== "string" || password.length < 8) {
    return c.json({ error: "password must be at least 8 characters" }, 400);
  }

  const normalizedEmail = email.toLowerCase().trim();

  const existing = await c.env.DB.prepare(
    "SELECT id FROM users WHERE email = ?"
  )
    .bind(normalizedEmail)
    .first();
  if (existing) {
    return c.json({ error: "email already registered" }, 409);
  }

  const passwordHash = await hashPassword(password);
  const result = await c.env.DB.prepare(
    "INSERT INTO users (email, password_hash) VALUES (?, ?) RETURNING id, email, created_at"
  )
    .bind(normalizedEmail, passwordHash)
    .first<{ id: number; email: string; created_at: string }>();

  if (!result) {
    return c.json({ error: "failed to create user" }, 500);
  }

  const token = await createSession(c.env.SESSION, {
    userId: result.id,
    email: result.email,
  });

  setCookie(c, SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: true,
    sameSite: "Strict",
    maxAge: SESSION_MAX_AGE,
    path: "/",
  });

  return c.json({ user: { id: result.id, email: result.email } }, 201);
});

// POST /api/auth/login
authRouter.post("/login", async (c) => {
  let body: { email?: unknown; password?: unknown };
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "invalid JSON body" }, 400);
  }

  const { email, password } = body;
  if (!email || typeof email !== "string") {
    return c.json({ error: "email is required" }, 400);
  }
  if (!password || typeof password !== "string") {
    return c.json({ error: "password is required" }, 400);
  }

  const user = await c.env.DB.prepare(
    "SELECT id, email, password_hash FROM users WHERE email = ?"
  )
    .bind(email.toLowerCase().trim())
    .first<{ id: number; email: string; password_hash: string }>();

  if (!user) {
    // Hash anyway to prevent timing-based user enumeration
    await hashPassword(password);
    return c.json({ error: "invalid credentials" }, 401);
  }

  const valid = await verifyPassword(password, user.password_hash);
  if (!valid) {
    return c.json({ error: "invalid credentials" }, 401);
  }

  const token = await createSession(c.env.SESSION, {
    userId: user.id,
    email: user.email,
  });

  setCookie(c, SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: true,
    sameSite: "Strict",
    maxAge: SESSION_MAX_AGE,
    path: "/",
  });

  return c.json({ user: { id: user.id, email: user.email } });
});

// POST /api/auth/logout
authRouter.post("/logout", async (c) => {
  const token = getCookie(c, SESSION_COOKIE_NAME);
  if (token) {
    await deleteSession(c.env.SESSION, token);
  }
  deleteCookie(c, SESSION_COOKIE_NAME, { path: "/" });
  return c.json({ message: "logged out" });
});

// GET /api/auth/me
authRouter.get("/me", async (c) => {
  const sessionUser = await getSessionUser(c);
  if (!sessionUser) {
    return c.json({ error: "not authenticated" }, 401);
  }

  const user = await c.env.DB.prepare(
    "SELECT id, email, created_at FROM users WHERE id = ?"
  )
    .bind(sessionUser.userId)
    .first<{ id: number; email: string; created_at: string }>();

  if (!user) {
    return c.json({ error: "user not found" }, 404);
  }

  return c.json({ user });
});
