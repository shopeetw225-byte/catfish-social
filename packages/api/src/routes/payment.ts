import { Hono } from "hono";
import type { Env } from "../index";

export const paymentRouter = new Hono<{ Bindings: Env }>();

// TODO: ECPay (台灣)
paymentRouter.post("/ecpay/create", async (c) => {
  return c.json({ message: "TODO: ECPay order creation" });
});

paymentRouter.post("/ecpay/callback", async (c) => {
  return c.json({ message: "TODO: ECPay payment callback" });
});

// TODO: 微信支付 (大陸)
paymentRouter.post("/wechat/create", async (c) => {
  return c.json({ message: "TODO: WeChat Pay order creation" });
});

paymentRouter.post("/wechat/callback", async (c) => {
  return c.json({ message: "TODO: WeChat Pay callback" });
});

// TODO: 支付寶 (大陸)
paymentRouter.post("/alipay/create", async (c) => {
  return c.json({ message: "TODO: Alipay order creation" });
});

paymentRouter.post("/alipay/callback", async (c) => {
  return c.json({ message: "TODO: Alipay callback" });
});
