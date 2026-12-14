import { z } from "zod";

export type Review = { _id: string; name: string; text: string; createdAt: string };

export type AdminReview = Review & {
  status: "pending" | "approved";
  product: { _id: string; foodName: string } | null;
};

/** Same limits as the API (food-api/src/controllers/review/validate-review.ts). */
export const reviewSchema = z.object({
  name: z.string().trim().min(2, "Нэрээ бичнэ үү (2-оос дээш үсэг)").max(40, "Нэр 40 тэмдэгтээс ихгүй байна"),
  text: z.string().trim().min(3, "Сэтгэгдлээ бичнэ үү").max(1000, "Сэтгэгдэл 1000 тэмдэгтээс ихгүй байна"),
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
