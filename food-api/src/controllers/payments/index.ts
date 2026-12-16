import { createHmac, timingSafeEqual } from "crypto";
import { orderModel } from "../../models/food-order.model";
import { COUNTRYSIDE } from "../../utils/delivery";
import { mailEnabled } from "../../utils/mail";
import { startPayment, syncPayment } from "../../utils/order-payment";
import { wireEnabled } from "../../utils/wire";

const TOKEN_RE = /^[a-f0-9]{48}$/;

// The token is random and known only to the buyer (order numbers can be guessed).
const findByToken = (token: unknown) => {
  const t = String(token ?? "");
  return TOKEN_RE.test(t) ? orderModel.findOne({ payToken: t }) : null;
};

const view = (o: any) => ({
  orderNumber: o.orderNumber,
  totalPrice: o.totalPrice,
  deliveryFee: o.deliveryFee,
  deliveryMethod: o.deliveryMethod,
  shippingAddress: o.deliveryMethod === "pickup" ? o.shippingAddress : undefined,
  countryside: o.district === COUNTRYSIDE,
  preOrder: o.foodOrderItems.some((i: any) => i.preOrder),
  emailed: !!o.confirmationSentAt,
  status: o.status,
  paid: !!o.paidAt || ["Paid", "Shipped", "Delivered"].includes(o.status),
  canPay: wireEnabled() && o.status === "Pending" && !o.paidAt,
});

export const getPaymentConfig = (_req, res) => {
  res.set("Cache-Control", "no-store");
  res.json({ online: wireEnabled(), email: mailEnabled() });
};

export const getPaymentStatus = async (req, res) => {
  res.set("Cache-Control", "no-store");
  try {
    let order: any = await findByToken(req.params.token);
    if (!order) return res.status(404).json({ message: "Order not found" });
    try {
      order = await syncPayment(order);
    } catch (error) {
      // Wire is unreachable: show what we know, the page asks again.
      console.error("Payment check failed:", error instanceof Error ? error.message : error);
    }
    return res.json({ order: view(order) });
  } catch (error) {
    console.error("Payment status failed:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const startOrderPayment = async (req, res) => {
  res.set("Cache-Control", "no-store");
  if (!wireEnabled()) return res.status(503).json({ message: "Online payment is off" });
  try {
    const order: any = await findByToken(req.params.token);
    if (!order) return res.status(404).json({ message: "Order not found" });
    if (!view(order).canPay) return res.json({ url: null, order: view(order) });
    const result = await startPayment(order);
    return res.json({ url: result.url, order: view(result.order) });
  } catch (error) {
    console.error("Start payment failed:", error instanceof Error ? error.message : error);
    return res.status(502).json({ message: "Payment unavailable" });
  }
};

const MAX_AGE_SECONDS = 300;

/** WirePayment-Signature: t=<unix seconds>,v1=<hex HMAC-SHA256 of "t.rawBody"> */
const validSignature = (header: string, rawBody: Buffer | undefined, secret: string) => {
  const t = /(?:^|,)\s*t=(\d+)/.exec(header)?.[1];
  const v1 = /(?:^|,)\s*v1=([a-f0-9]{64})/i.exec(header)?.[1];
  if (!t || !v1 || !rawBody) return false;
  if (Math.abs(Date.now() / 1000 - Number(t)) > MAX_AGE_SECONDS) return false;
  const expected = createHmac("sha256", secret).update(`${t}.`).update(rawBody).digest();
  return timingSafeEqual(expected, Buffer.from(v1, "hex"));
};

/**
 * Wire tells us something happened. The body is only a hint: the payment is read back from Wire
 * before anything changes, so this is safe before WIRE_WEBHOOK_SECRET is set too (Wire has to get
 * a 2xx here to verify the address, and shows the secret only when the address is added).
 */
export const wireWebhook = async (req, res) => {
  const secret = (process.env.WIRE_WEBHOOK_SECRET || "").trim();
  if (secret && !validSignature(String(req.headers["wirepayment-signature"] ?? ""), req.rawBody, secret)) {
    return res.status(400).json({ message: "Bad signature" });
  }
  const id = String(req.body?.data?.id ?? "");
  if (req.body?.type !== "payment_intent.succeeded" || !/^pi_[A-Za-z0-9]{1,80}$/.test(id)) {
    return res.json({ received: true });
  }
  try {
    const order: any = await orderModel.findOne({ paymentIntentId: id });
    if (order) await syncPayment(order);
    return res.json({ received: true });
  } catch (error) {
    console.error("Wire webhook failed:", error instanceof Error ? error.message : error);
    return res.status(500).json({ message: "Try again" }); // 5xx → Wire sends it again
  }
};
