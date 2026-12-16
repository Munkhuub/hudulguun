import type { Stocked } from "@/lib/stock";

export type StockMode = "available" | "counted" | "out" | "preorder";
export type StockForm = { mode: StockMode; count: string; preOrderPrice: string };

export const EMPTY_STOCK: StockForm = { mode: "available", count: "", preOrderPrice: "" };

export const stockFormOf = (p: Stocked & { preOrderPrice?: number | null }): StockForm => ({
  mode: p.isPreOrder ? "preorder" : typeof p.stock !== "number" ? "available" : p.stock > 0 ? "counted" : "out",
  count: !p.isPreOrder && p.stock ? String(p.stock) : "",
  preOrderPrice: p.preOrderPrice ? String(p.preOrderPrice) : "",
});

// Same rules as validate-food.ts in the API. Returns a message for the admin, or null if valid.
export const stockFormError = ({ mode, count, preOrderPrice }: StockForm, price: number): string | null => {
  if (mode === "counted") {
    const n = Number(count);
    if (!count.trim() || !Number.isInteger(n) || n < 0) return "Үлдэгдлийн тоогоо оруулна уу";
    if (n > 100000) return "Үлдэгдлийн тоо хэт их байна";
  }
  if (mode === "preorder" && preOrderPrice) {
    const value = Number(preOrderPrice);
    if (!Number.isInteger(value) || value <= 0) return "Үнэ 0-ээс их бүхэл тоо байх ёстой";
    if (value >= price) return "Урьдчилсан захиалгын үнэ үндсэн үнээс бага байх ёстой";
  }
  return null;
};

/**
 * Fields to send to the API. When editing, the stock is sent only if the admin changed it: orders
 * may have lowered it since this page was opened, and saving another field must not undo that.
 */
export const stockPayload = (form: StockForm, initial?: StockForm) => {
  const { mode, count, preOrderPrice } = form;
  const unchanged = initial && initial.mode === mode && initial.count === count;
  return {
    isPreOrder: mode === "preorder",
    preOrderPrice: mode === "preorder" && preOrderPrice ? Number(preOrderPrice) : null,
    ...(!unchanged && { stock: mode === "counted" ? Number(count) : mode === "out" ? 0 : null }),
  };
};
