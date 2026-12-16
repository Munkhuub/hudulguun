import { api } from "@/axios";
import { COUNTRYSIDE } from "@/lib/delivery";

export const DISTRICTS = [
  "Баянгол",
  "Баянзүрх",
  "Сонгинохайрхан",
  "Сүхбаатар",
  "Хан-Уул",
  "Чингэлтэй",
  "Налайх",
  "Багануур",
  "Багахангай",
  COUNTRYSIDE,
] as const;

export const LAST_ORDER_KEY = "hg:lastOrder";

/** For questions about an order. */
export const ORDER_PHONE = "91010069";

export const MESSENGER_URL = "https://m.me/Hudulguunmn";

/** Order page for the buyer. The token lets guests see and pay their own order. */
export const successPath = (o: { orderNumber?: string; payToken?: string }) =>
  `/checkout/success?n=${encodeURIComponent(o.orderNumber ?? "")}${o.payToken ? `&t=${o.payToken}` : ""}`;

/** Address of the payment page, or null when there is nothing left to pay. Throws when it can't be opened. */
export const startPayment = async (token: string): Promise<string | null> => {
  const { data } = await api.post(`/payments/${token}/start`);
  return typeof data?.url === "string" && data.url ? data.url : null;
};

// Optional — set in Vercel env to show bank transfer details on the confirmation page.
export const BANK = {
  name: process.env.NEXT_PUBLIC_BANK_NAME ?? "",
  account: process.env.NEXT_PUBLIC_BANK_ACCOUNT ?? "",
  holder: process.env.NEXT_PUBLIC_BANK_HOLDER ?? "",
};
