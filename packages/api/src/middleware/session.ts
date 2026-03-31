import { getCookie } from "hono/cookie";
import type { Context, Next } from "hono";
import type { Env } from "../index";

export const SESSION_COOKIE_NAME = "session_token";
const SESSION_TTL = 7 * 24 * 60 * 60; // 7 days in seconds

export interface SessionUser {
  userId: number;
  email: string;
}

export async function createSession(
  kv: KVNamespace,
  user: SessionUser
): Promise<string> {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  const token = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  await kv.put(`session:${token}`, JSON.stringify(user), {
    expirationTtl: SESSION_TTL,
  });
  return token;
}

export async function deleteSession(
  kv: KVNamespace,
  token: string
): Promise<void> {
  await kv.delete(`session:${token}`);
}

export async function getSessionUser(
  c: Context<{ Bindings: Env }>
): Promise<SessionUser | null> {
  const token = getCookie(c, SESSION_COOKIE_NAME);
  if (!token) return null;
  const data = await c.env.SESSION.get(`session:${token}`);
  if (!data) return null;
  try {
    return JSON.parse(data) as SessionUser;
  } catch {
    return null;
  }
}

export async function sessionMiddleware(
  c: Context<{ Bindings: Env }>,
  next: Next
) {
  await next();
}
