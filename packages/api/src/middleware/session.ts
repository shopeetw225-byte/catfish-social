import type { Context, Next } from "hono";
import type { Env } from "../index";

/**
 * KV-based session middleware
 * TODO: implement full session management
 */
export async function sessionMiddleware(
  c: Context<{ Bindings: Env }>,
  next: Next
) {
  await next();
}
