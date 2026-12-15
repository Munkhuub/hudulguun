import { orderModel } from "../models/food-order.model";
import {
  cancelPaymentIntent,
  createCheckoutSession,
  createPaymentIntent,
  getPaymentIntent,
  wireEnabled,
  WireError,
  type PaymentIntent,
} from "./wire";

const siteUrl = () => (process.env.SITE_URL || "https://www.hudulguun.com").replace(/\/+$/, "");

/**
 * Applies what Wire says about a payment to the order. Wire is always asked directly, so neither the
 * buyer's redirect nor a forged webhook can mark an order as paid.
 */
const applyIntent = async (order: any, intent: PaymentIntent) => {
  if (intent.status !== "succeeded") return order;
  if (
    intent.amount !== order.totalPrice ||
    intent.currency !== "MNT" ||
    intent.metadata?.order_id !== String(order._id)
  ) {
    console.error(`Payment ${intent.id} does not match order ${order.orderNumber}: check it by hand`);
    return order;
  }
  const now = new Date();
  // paidAt is recorded even if an admin has already moved the order on; the status only goes Pending → Paid.
  await orderModel.updateOne({ _id: order._id, paidAt: null }, { paidAt: now, updatedAt: now });
  await orderModel.updateOne({ _id: order._id, status: "Pending" }, { status: "Paid" });
  return (await orderModel.findById(order._id)) ?? order;
};

/** Asks Wire about the order's current payment and updates the order. */
export const syncPayment = async (order: any) => {
  if (!wireEnabled() || !order.paymentIntentId || order.paidAt) return order;
  return applyIntent(order, await getPaymentIntent(order.paymentIntentId));
};

/**
 * Returns the page where the buyer pays. An order has one open payment at a time: the same page is
 * returned until that payment expires, and only then is a new one made, so nobody pays twice.
 */
export const startPayment = async (order: any): Promise<{ order: any; url: string | null }> => {
  if (order.paymentIntentId) {
    const intent = await getPaymentIntent(order.paymentIntentId);
    if (intent.status === "succeeded") return { order: await applyIntent(order, intent), url: null };
    if (intent.status !== "canceled") {
      return { order, url: order.checkoutUrl || (await openCheckout(order, intent.id)) };
    }
  }

  const attempt = (order.paymentAttempt ?? 0) + 1;
  const intent = await createPaymentIntent(
    {
      amount: order.totalPrice,
      description: `Hudul Guun захиалга ${order.orderNumber}`,
      metadata: { order_id: String(order._id), order_number: String(order.orderNumber) },
    },
    // Two taps at the same moment send the same key, so Wire makes one payment.
    `order-${order._id}-pay-${attempt}`
  );
  await orderModel.updateOne(
    { _id: order._id },
    { paymentIntentId: intent.id, paymentAttempt: attempt, checkoutUrl: "" }
  );
  return { order, url: await openCheckout(order, intent.id) };
};

const openCheckout = async (order: any, intentId: string) => {
  const back = `${siteUrl()}/checkout/success?n=${encodeURIComponent(order.orderNumber)}&t=${order.payToken}`;
  const session = await createCheckoutSession({ payment_intent: intentId, success_url: back, cancel_url: back });
  if (!/^https?:\/\//.test(session.url ?? "")) throw new WireError("invalid_checkout_url", 502);
  await orderModel.updateOne({ _id: order._id, paymentIntentId: intentId }, { checkoutUrl: session.url });
  return session.url;
};

/** The admin settled or canceled the order by hand: close the unpaid online payment. Best effort. */
export const closePayment = async (order: any) => {
  if (!wireEnabled() || !order.paymentIntentId || order.paidAt) return;
  try {
    await cancelPaymentIntent(order.paymentIntentId);
  } catch (error) {
    // It may have been paid a moment ago; record that instead of losing it.
    await syncPayment(order).catch(() => undefined);
    console.error("Close payment failed:", error instanceof Error ? error.message : error);
  }
};

const SYNC_WINDOW_MS = 48 * 60 * 60 * 1000;
const SYNC_MAX = 10;

/**
 * Catches payments whose webhook was missed and whose buyer never came back to the site.
 * Runs when the admin opens the order list.
 */
export const syncRecentPayments = async () => {
  if (!wireEnabled()) return;
  const orders = await orderModel
    .find({
      status: "Pending",
      paidAt: null,
      paymentIntentId: { $gt: "" },
      createdAt: { $gt: new Date(Date.now() - SYNC_WINDOW_MS) },
    })
    .sort({ createdAt: -1 })
    .limit(SYNC_MAX);
  const results = await Promise.allSettled(orders.map(syncPayment));
  for (const r of results) {
    if (r.status === "rejected") console.error("Payment sync failed:", r.reason?.message ?? r.reason);
  }
};
