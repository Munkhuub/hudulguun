const siteUrl = () => (process.env.SITE_URL || "https://www.hudulguun.com").replace(/\/+$/, "");

/** The buyer's own page for an order: payment, status and delivery. */
export const orderPageUrl = (order: any) =>
  `${siteUrl()}/checkout/success?n=${encodeURIComponent(order.orderNumber)}&t=${order.payToken}`;
