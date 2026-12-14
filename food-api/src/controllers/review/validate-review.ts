import { isValidObjectId } from "mongoose";

export type ReviewInput = { product: string; name: string; text: string; rating: number };

export const NAME_MIN = 2;
export const NAME_MAX = 40;
export const TEXT_MIN = 3;
export const TEXT_MAX = 1000;

// Drops control characters (keeps line breaks) and trims.
const clean = (v: unknown) =>
  String(v ?? "")
    .replace(/[\u0000-\u0009\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/\r\n?/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

export const validateReview = (body: any): { data: ReviewInput } | { error: string } => {
  if (!body || typeof body !== "object") return { error: "Invalid body" };
  const product = String(body.product ?? "");
  if (!isValidObjectId(product)) return { error: "Invalid product" };
  const name = clean(body.name).replace(/\s+/g, " ");
  if (name.length < NAME_MIN || name.length > NAME_MAX) return { error: "Invalid name" };
  const text = clean(body.text);
  if (text.length < TEXT_MIN || text.length > TEXT_MAX) return { error: "Invalid text" };
  const rating = Number(body.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return { error: "Invalid rating" };
  return { data: { product, name, text, rating } };
};

/** Product ids from "?product=a,b" (the two sensory mat colours share their comments). */
export const parseProductIds = (raw: unknown): string[] | null => {
  const ids = String(raw ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (ids.length === 0 || ids.length > 10 || !ids.every((id) => isValidObjectId(id))) return null;
  return [...new Set(ids)];
};
