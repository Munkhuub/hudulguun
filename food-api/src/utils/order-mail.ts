import { orderModel } from "../models/food-order.model";
import { COUNTRYSIDE } from "./delivery";
import { mailEnabled, sendMail } from "./mail";
import { orderPageUrl } from "./site-url";

const fmt = (n: number) => `${n.toLocaleString("en-US")}₮`;
const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const deliveryText = (order: any): { text: string; address: string } => {
  if (order.deliveryMethod === "pickup") {
    return {
      text: "Захиалгаа доорх хаягаас очиж авна. Бэлэн болмогц бид тантай утсаар холбогдоно.",
      address: String(order.shippingAddress ?? "").replace(/^Очиж авах: /, ""),
    };
  }
  if (order.district === COUNTRYSIDE) {
    return {
      text: "Орон нутгийн хүргэлтийн хугацаа, төлбөрийн талаар бид тантай утсаар холбогдоно.",
      address: order.shippingAddress,
    };
  }
  if (order.foodOrderItems.some((i: any) => i.preOrder)) {
    return {
      text: "Урьдчилсан захиалгын бараа ирмэгц бид тантай утсаар холбогдож, хүргэх өдрийг хэлнэ.",
      address: order.shippingAddress,
    };
  }
  return { text: "Хүргэлт 24–48 цагийн дотор доорх хаягаар очно.", address: order.shippingAddress };
};

const buildMail = (order: any) => {
  const { text, address } = deliveryText(order);
  const url = orderPageUrl(order);
  const lines: [string, string][] = order.foodOrderItems.map((i: any) => [
    `${i.food?.foodName ?? "Бүтээгдэхүүн"}${i.variant ? ` · ${i.variant}` : ""} × ${i.quantity}`,
    fmt(i.price * i.quantity),
  ]);
  if (order.deliveryFee) lines.push(["Хүргэлт", fmt(order.deliveryFee)]);
  const total = fmt(order.totalPrice);

  const row = (a: string, b: string, style = "") =>
    `<tr><td style="padding:6px 0;${style}">${esc(a)}</td><td style="padding:6px 0 6px 16px;text-align:right;white-space:nowrap;${style}">${esc(b)}</td></tr>`;
  return {
    subject: `Захиалга амжилттай боллоо · ${order.orderNumber}`,
    text: [
      `Сайн байна уу, ${order.customerName}!`,
      "",
      `Таны ${order.orderNumber} дугаартай захиалга амжилттай боллоо. Төлбөр төлөгдсөн.`,
      "",
      text,
      `Хаяг: ${address}`,
      `Утас: ${order.phone}`,
      "",
      ...lines.map(([a, b]) => `${a}: ${b}`),
      `Нийт: ${total}`,
      "",
      `Захиалгаа харах: ${url}`,
      "",
      "Hudul Guun",
    ].join("\n"),
    html: `<!doctype html><html lang="mn"><body style="margin:0;background:#F4F2EF;padding:24px 12px;font-family:Arial,Helvetica,sans-serif;color:#1E2643;font-size:16px;line-height:1.5">
<div style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:20px;padding:28px 24px">
<h1 style="margin:0 0 16px;font-size:24px;line-height:1.25">Захиалга амжилттай боллоо</h1>
<p style="margin:0 0 16px">Сайн байна уу, ${esc(order.customerName)}! Таны <b>${esc(order.orderNumber)}</b> дугаартай захиалгын төлбөр төлөгдсөн.</p>
<div style="background:#F4F2EF;border-radius:14px;padding:16px;margin:0 0 16px">
<p style="margin:0 0 8px;font-weight:bold">${esc(text)}</p>
<p style="margin:0">${esc(address)}<br>Утас: ${esc(order.phone)}</p>
</div>
<table role="presentation" width="100%" style="border-collapse:collapse;font-size:15px">${lines.map(([a, b]) => row(a, b)).join("")}${row("Нийт", total, "font-weight:bold;border-top:1px solid #dddddd")}</table>
<p style="margin:24px 0 0"><a href="${esc(url)}" style="display:inline-block;background:#1E2643;color:#ffffff;text-decoration:none;font-weight:bold;border-radius:999px;padding:12px 24px">Захиалгаа харах</a></p>
</div></body></html>`,
  };
};

// A sender that stopped halfway gives up its claim after this long.
const CLAIM_MS = 2 * 60 * 1000;

/**
 * Emails the buyer once, when the order is paid. Safe to call from several places at the same time.
 * Never throws: a mail problem must not break the payment. Failed emails are tried again later.
 */
export const sendOrderConfirmation = async (orderId: unknown): Promise<void> => {
  if (!mailEnabled()) return;
  try {
    const now = new Date();
    const order: any = await orderModel
      .findOneAndUpdate(
        {
          _id: orderId,
          status: "Paid",
          email: { $gt: "" },
          confirmationSentAt: null,
          $or: [{ confirmationClaimedAt: null }, { confirmationClaimedAt: { $lt: new Date(now.getTime() - CLAIM_MS) } }],
        },
        { confirmationClaimedAt: now },
        { new: true }
      )
      .populate("foodOrderItems.food", "foodName");
    if (!order) return;
    try {
      await sendMail({ to: order.email, ...buildMail(order) });
    } catch (error) {
      await orderModel.updateOne({ _id: order._id }, { $unset: { confirmationClaimedAt: 1 } });
      throw error;
    }
    await orderModel.updateOne({ _id: order._id }, { confirmationSentAt: new Date() });
  } catch (error) {
    console.error("Order email failed:", error instanceof Error ? error.message : error);
  }
};

const RETRY_WINDOW_MS = 24 * 60 * 60 * 1000;
const RETRY_MAX = 5;

/** Sends emails that failed earlier. Runs when the admin opens the order list. */
export const retryConfirmations = async () => {
  if (!mailEnabled()) return;
  const orders = await orderModel
    .find({
      status: "Paid",
      email: { $gt: "" },
      confirmationSentAt: null,
      updatedAt: { $gt: new Date(Date.now() - RETRY_WINDOW_MS) },
    })
    .sort({ updatedAt: -1 })
    .limit(RETRY_MAX)
    .select("_id");
  await Promise.all(orders.map((o) => sendOrderConfirmation(o._id)));
};
