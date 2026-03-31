import { Hono } from "hono";
import type { Context } from "hono";
import type { Env } from "../index";
import { generateFourGrid } from "../services/gemini";
import { splitImage } from "../services/image";

export const generateRouter = new Hono<{ Bindings: Env }>();

// KV-based rate limiting: max 10 requests per IP per minute
async function checkRateLimit(
  kv: KVNamespace,
  ip: string
): Promise<{ allowed: boolean; remaining: number }> {
  const key = `rate:generate:${ip}`;
  const limit = 10;

  const current = await kv.get(key);
  const count = current ? parseInt(current, 10) : 0;

  if (count >= limit) {
    return { allowed: false, remaining: 0 };
  }

  await kv.put(key, String(count + 1), { expirationTtl: 60 });
  return { allowed: true, remaining: limit - count - 1 };
}

async function handleGenerate(c: Context<{ Bindings: Env }>) {
  let body: { content?: unknown; style?: unknown; layout?: unknown };
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "invalid JSON body" }, 400);
  }

  const { content, style, layout } = body;

  if (!content || typeof content !== "string" || content.trim().length === 0) {
    return c.json({ error: "content is required" }, 400);
  }
  if (content.length > 2000) {
    return c.json({ error: "content too long (max 2000 chars)" }, 400);
  }

  const ip =
    c.req.header("cf-connecting-ip") ??
    c.req.header("x-forwarded-for") ??
    "unknown";

  const { allowed, remaining } = await checkRateLimit(c.env.SESSION, ip);
  if (!allowed) {
    return c.json({ error: "rate limit exceeded, try again in a minute" }, 429);
  }

  if (!c.env.GEMINI_API_KEY) {
    return c.json({ error: "service not configured" }, 503);
  }

  const styleStr = typeof style === "string" ? style : "cute";
  const layoutStr = typeof layout === "string" ? layout : "balanced";

  const fullImage = await generateFourGrid(c.env.GEMINI_API_KEY, {
    content: content.trim(),
    style: styleStr,
    layout: layoutStr,
  });

  const grids = await splitImage(fullImage);

  return c.json({
    full: fullImage,
    grids,
    meta: {
      style: styleStr,
      layout: layoutStr,
      generatedAt: new Date().toISOString(),
      remaining,
    },
  });
}

function withErrorHandling(
  handler: (c: Context<{ Bindings: Env }>) => Promise<Response>
) {
  return async (c: Context<{ Bindings: Env }>) => {
    try {
      return await handler(c);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "generation failed";
      if (msg.includes("Gemini API error: 429")) {
        return c.json({ error: "upstream rate limit, try again later" }, 503);
      }
      if (msg.includes("Gemini API error: 400")) {
        return c.json({ error: "invalid request to generation service" }, 400);
      }
      if (msg.includes("Gemini did not return an image")) {
        return c.json({ error: "generation produced no image, try rephrasing" }, 422);
      }
      if (msg.startsWith("splitImage:")) {
        console.error("[generate] image split error:", msg);
        return c.json({ error: "image processing failed" }, 500);
      }
      console.error("[generate] error:", msg);
      return c.json({ error: "generation failed" }, 500);
    }
  };
}

// POST /api/generate  (base endpoint per acceptance criteria)
generateRouter.post("/", withErrorHandling(handleGenerate));

// POST /api/generate/four-grid  (explicit endpoint)
generateRouter.post("/four-grid", withErrorHandling(handleGenerate));
