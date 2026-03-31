import { Hono } from "hono";
import type { Env } from "../index";

export const authRouter = new Hono<{ Bindings: Env }>();

// TODO: implement auth routes
authRouter.post("/login", async (c) => {
  return c.json({ message: "TODO" });
});

authRouter.post("/register", async (c) => {
  return c.json({ message: "TODO" });
});
