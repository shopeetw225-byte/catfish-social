import { Hono } from "hono";
import type { Env } from "../index";
import { generateFourGrid } from "../services/gemini";
import { splitImage } from "../services/image";

export const generateRouter = new Hono<{ Bindings: Env }>();

// POST /api/generate/four-grid
generateRouter.post("/four-grid", async (c) => {
  const { content, style, layout } = await c.req.json<{
    content: string;
    style?: string;
    layout?: string;
  }>();

  if (!content) {
    return c.json({ error: "content is required" }, 400);
  }

  // 1. Gemini 生成完整四格圖
  const fullImage = await generateFourGrid(c.env.GEMINI_API_KEY, {
    content,
    style: style ?? "cute",
    layout: layout ?? "balanced",
  });

  // 2. 分割成四格
  const grids = await splitImage(fullImage);

  return c.json({
    full: fullImage,
    grids,
    meta: { style, layout, generatedAt: new Date().toISOString() },
  });
});
