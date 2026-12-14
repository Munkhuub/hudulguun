"use client";

import { useCallback, useEffect, useState } from "react";
import { isAxiosError } from "axios";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/axios";
import { Stars } from "@/components/Stars";
import {
  formatRating,
  formatReviewDate,
  reviewSchema,
  sanitizeReviews,
  sanitizeStats,
  type Review,
  type ReviewStats,
} from "@/lib/review";

type Props = {
  /** The product a new comment is saved under. */
  productId: string;
  /** Products whose comments are shown together (both sensory mat colours). */
  groupIds: string[];
};

const field =
  "w-full rounded-xl border border-[#1E2643]/15 bg-white px-3 py-2.5 text-sm text-[#1E2643] placeholder:text-[#1E2643]/40 focus:border-[#1E2643]/50 focus:outline-none";

export const ProductReviews = ({ productId, groupIds }: Props) => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [stats, setStats] = useState<ReviewStats>({ count: 0, ratingCount: 0, average: null });
  const [rating, setRating] = useState(0);
  const [state, setState] = useState<"loading" | "error" | "ready">("loading");
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<{ name?: string; text?: string; rating?: string }>({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const ids = groupIds.join(",");

  const load = useCallback(async () => {
    setState("loading");
    try {
      const { data } = await api.get("/reviews", { params: { product: ids } });
      setReviews(sanitizeReviews(data?.reviews));
      setStats(sanitizeStats(data));
      setState("ready");
    } catch {
      setState("error");
    }
  }, [ids]);

  useEffect(() => {
    load();
  }, [load]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    const parsed = reviewSchema.safeParse({ name, text, rating: rating || undefined });
    if (!parsed.success) {
      const f = parsed.error.flatten().fieldErrors;
      setErrors({ name: f.name?.[0], text: f.text?.[0], rating: f.rating?.[0] });
      return;
    }
    setErrors({});
    setSending(true);
    try {
      await api.post("/reviews", { product: productId, ...parsed.data, website });
      setName("");
      setText("");
      setRating(0);
      setSent(true);
      toast.success("Баярлалаа! Таны сэтгэгдэл шалгагдсаны дараа харагдана.");
    } catch (err) {
      const status = isAxiosError(err) ? err.response?.status : undefined;
      toast.error(
        status === 429
          ? "Хэт олон удаа илгээлээ. Түр хүлээгээд дахин оролдоно уу."
          : "Сэтгэгдэл илгээж чадсангүй. Дахин оролдоно уу."
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="mt-6" aria-label="Сэтгэгдэл">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <p className="text-sm font-semibold text-[#1E2643]">Сэтгэгдэл</p>
        {state === "ready" && stats.average !== null && (
          <p className="flex items-center gap-1.5 text-sm text-[#1E2643]/70">
            <Stars value={stats.average} />
            <span className="font-semibold text-[#1E2643]">{formatRating(stats.average)}</span>
            <span>({stats.ratingCount} үнэлгээ)</span>
          </p>
        )}
      </div>

      {state === "loading" ? (
        <div className="mt-3 flex flex-col gap-2" aria-busy="true">
          <div className="h-14 animate-pulse rounded-xl bg-[#1E2643]/5" />
          <div className="h-14 animate-pulse rounded-xl bg-[#1E2643]/5" />
        </div>
      ) : state === "error" ? (
        <p className="mt-2 text-sm text-[#1E2643]/70">
          Сэтгэгдэл ачааллаж чадсангүй.{" "}
          <button type="button" onClick={load} className="font-medium text-[#1E2643] underline underline-offset-4">
            Дахин оролдох
          </button>
        </p>
      ) : reviews.length === 0 ? (
        <p className="mt-2 text-sm text-[#1E2643]/70">Одоогоор сэтгэгдэл алга. Эхний сэтгэгдлийг та үлдээгээрэй.</p>
      ) : (
        <ul className="mt-3 flex flex-col gap-2">
          {reviews.map((r) => (
            <li key={r._id} className="rounded-xl bg-[#1E2643]/5 px-3 py-2.5">
              <p className="flex items-baseline justify-between gap-2 text-sm">
                <span className="font-semibold text-[#1E2643]">{r.name}</span>
                <span className="shrink-0 text-xs text-[#1E2643]/50">{formatReviewDate(r.createdAt)}</span>
              </p>
              {typeof r.rating === "number" && r.rating >= 1 && (
                <div className="mt-1">
                  <Stars value={r.rating} className="size-3.5" />
                </div>
              )}
              <p className="mt-1 text-sm whitespace-pre-line text-[#1E2643]/75">{r.text}</p>
            </li>
          ))}
        </ul>
      )}

      {sent ? (
        <div className="mt-4 rounded-xl bg-green-50 px-3 py-3 text-sm text-green-900" role="status">
          Баярлалаа! Таны сэтгэгдэл шалгагдсаны дараа энд харагдана.{" "}
          <button type="button" onClick={() => setSent(false)} className="font-medium underline underline-offset-4">
            Дахин бичих
          </button>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="mt-4 flex flex-col gap-2">
          <p className="text-sm font-medium text-[#1E2643]">Сэтгэгдэл үлдээх</p>
          <div role="radiogroup" aria-label="Үнэлгээ" aria-invalid={!!errors.rating} className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={rating === n}
                aria-label={`${n} од`}
                onClick={() => {
                  setRating(n);
                  setErrors((e) => ({ ...e, rating: undefined }));
                }}
                className="flex size-11 items-center justify-center rounded-full focus-visible:ring-2 focus-visible:ring-[#1E2643]/40 focus-visible:outline-none"
              >
                <Star
                  className={`size-7 ${n <= rating ? "fill-[#F5B301] text-[#F5B301]" : "text-[#1E2643]/25"}`}
                  strokeWidth={1.5}
                  aria-hidden
                />
              </button>
            ))}
            {rating > 0 && <span className="ml-1 text-sm text-[#1E2643]/70">{rating}/5</span>}
          </div>
          {errors.rating && <p className="text-xs text-red-600">{errors.rating}</p>}
          <label className="sr-only" htmlFor={`review-name-${productId}`}>Таны нэр</label>
          <input
            id={`review-name-${productId}`}
            className={field}
            placeholder="Таны нэр"
            value={name}
            maxLength={40}
            autoComplete="given-name"
            onChange={(e) => {
              setName(e.target.value);
              if (errors.name) setErrors((er) => ({ ...er, name: undefined }));
            }}
            aria-invalid={!!errors.name}
          />
          {errors.name && <p className="text-xs text-red-600">{errors.name}</p>}
          <label className="sr-only" htmlFor={`review-text-${productId}`}>Сэтгэгдэл</label>
          <textarea
            id={`review-text-${productId}`}
            className={`${field} min-h-24 resize-y`}
            placeholder="Бүтээгдэхүүний талаарх сэтгэгдлээ бичээрэй"
            value={text}
            maxLength={1000}
            onChange={(e) => {
              setText(e.target.value);
              if (errors.text) setErrors((er) => ({ ...er, text: undefined }));
            }}
            aria-invalid={!!errors.text}
          />
          {errors.text && <p className="text-xs text-red-600">{errors.text}</p>}
          {/* Hidden from people; bots that fill every field are dropped by the API. */}
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="absolute -left-[9999px] h-px w-px opacity-0"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
          <button
            type="submit"
            disabled={sending}
            className="min-h-11 rounded-full bg-[#1E2643] px-5 text-sm font-semibold text-white disabled:opacity-60"
          >
            {sending ? "Илгээж байна…" : "Илгээх"}
          </button>
          <p className="text-xs text-[#1E2643]/50">Сэтгэгдэл админ шалгасны дараа харагдана.</p>
        </form>
      )}
    </section>
  );
};
