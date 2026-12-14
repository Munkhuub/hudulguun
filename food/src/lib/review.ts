import { z } from "zod";

export type Review = { _id: string; name: string; text: string; rating?: number; createdAt: string };

export type AdminReview = Review & {
  status: "pending" | "approved";
  product: { _id: string; foodName: string } | null;
};

/** Same limits as the API (food-api/src/controllers/review/validate-review.ts). */
export const reviewSchema = z.object({
  name: z.string().trim().min(2, "Нэрээ бичнэ үү (2-оос дээш үсэг)").max(40, "Нэр 40 тэмдэгтээс ихгүй байна"),
  text: z.string().trim().min(3, "Сэтгэгдлээ бичнэ үү").max(1000, "Сэтгэгдэл 1000 тэмдэгтээс ихгүй байна"),
  rating: z.number({ required_error: "Од сонгож үнэлнэ үү", invalid_type_error: "Од сонгож үнэлнэ үү" }).int().min(1, "Од сонгож үнэлнэ үү").max(5),
});

export const formatReviewDate = (iso: string) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`;
};

/** Drops malformed entries so one bad document can't break a product card. */
export const sanitizeReviews = (raw: unknown): Review[] =>
  Array.isArray(raw)
    ? raw.filter(
        (r): r is Review =>
          !!r && typeof r === "object" && typeof r._id === "string" && typeof r.name === "string" && typeof r.text === "string"
      )
    : [];

export type ReviewStats = { count: number; ratingCount: number; average: number | null };

export const sanitizeStats = (raw: unknown): ReviewStats => {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);
  return { count: num(r.count) ?? 0, ratingCount: num(r.ratingCount) ?? 0, average: num(r.average) };
};

/** Average shown with one decimal, e.g. "4.5". */
export const formatRating = (n: number) => n.toFixed(1);
