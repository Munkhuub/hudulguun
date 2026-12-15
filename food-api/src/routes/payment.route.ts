import { Router } from "express";
import { getPaymentConfig, getPaymentStatus, startOrderPayment, wireWebhook } from "../controllers/payments";
import { rateLimit } from "../middlewares/rate-limit";

const paymentRouter = Router();
const windowMs = 10 * 60 * 1000;

paymentRouter
  .get("/config", getPaymentConfig)
  .post("/webhook", rateLimit({ windowMs, max: 600 }), wireWebhook)
  // The success page asks every few seconds while the buyer pays.
  .get("/:token", rateLimit({ windowMs, max: 300 }), getPaymentStatus)
  .post("/:token/start", rateLimit({ windowMs, max: 20 }), startOrderPayment);

export default paymentRouter;
