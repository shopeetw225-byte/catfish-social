import { Hono } from "hono";
import { cors } from "hono/cors";
import { generateRouter } from "./routes/generate";
import { authRouter } from "./routes/auth";
import { paymentRouter } from "./routes/payment";

export type Env = {
  DB: D1Database;
  SESSION: KVNamespace;
  AI: Ai;
  GEMINI_API_KEY: string;
  ECPAY_MERCHANT_ID: string;
  ECPAY_HASH_KEY: string;
  ECPAY_HASH_IV: string;
};

const app = new Hono<{ Bindings: Env }>();

app.use("/*", cors());

app.get("/", (c) => c.json({ name: "貓魚社群助手 API", version: "0.0.1" }));

app.route("/api/generate", generateRouter);
app.route("/api/auth", authRouter);
app.route("/api/payment", paymentRouter);

export default app;
