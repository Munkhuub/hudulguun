"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, EyeOff, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/axios";
import { Stars } from "@/components/Stars";
import { Button } from "@/components/ui/button";
import { formatReviewDate, type AdminReview } from "@/lib/review";

type Tab = "pending" | "approved";

export default function ReviewsPage() {
  const [tab, setTab] = useState<Tab>("pending");
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [pending, setPending] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async (status: Tab) => {
    try {
      setLoadError(false);
      const { data } = await api.get("/reviews/all", { params: { status } });
      setReviews(Array.isArray(data?.reviews) ? data.reviews : []);
      setPending(typeof data?.pending === "number" ? data.pending : 0);
    } catch {
      setLoadError(true);
      toast.error("Сэтгэгдэл ачааллаж чадсангүй");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    load(tab);
  }, [tab, load]);

  const setStatus = async (r: AdminReview, status: Tab) => {
    setBusyId(r._id);
    try {
      await api.patch(`/reviews/${r._id}`, { status });
      toast.success(status === "approved" ? "Сайт дээр харагдана" : "Нуугдлаа");
      await load(tab);
    } catch {
      toast.error("Өөрчилж чадсангүй");
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (r: AdminReview) => {
    if (!window.confirm("Энэ сэтгэгдлийг устгах уу?")) return;
    setBusyId(r._id);
    try {
      await api.delete(`/reviews/${r._id}`);
      toast.success("Устгагдлаа");
      await load(tab);
    } catch {
      toast.error("Устгаж чадсангүй");
    } finally {
      setBusyId(null);
    }
  };

  const tabBtn = (t: Tab, label: string) => (
    <button
      type="button"
      onClick={() => setTab(t)}
      className={`rounded-full px-4 py-2 text-sm font-medium ${tab === t ? "bg-[#18181B] text-white" : "bg-[#F4F4F5] text-[#3F3F46]"}`}
      aria-pressed={tab === t}
    >
      {label}
    </button>
  );

  return (
    <div className="flex min-h-screen w-full flex-col gap-6 bg-[#E4E4E7] px-4 pt-16 pb-12 lg:px-10 lg:pt-6">
      <div className="rounded-lg bg-white p-4 sm:p-6">
        <h1 className="text-xl font-bold">Сэтгэгдэл</h1>
        <p className="mt-1 max-w-xl text-sm text-[#71717A]">
          Худалдан авагчдын шинэ сэтгэгдэл энд ирнэ. Зөвшөөрсөн сэтгэгдэл тухайн бүтээгдэхүүний «Дэлгэрэнгүй» хэсэгт
          харагдана.
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          {tabBtn("pending", `Хүлээгдэж буй${pending ? ` (${pending})` : ""}`)}
          {tabBtn("approved", "Зөвшөөрсөн")}
        </div>

        <div className="mt-6">
          {loading ? (
            <div className="flex flex-col gap-3" aria-busy="true">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-24 animate-pulse rounded-lg bg-[#F4F4F5]" />
              ))}
            </div>
          ) : loadError ? (
            <div className="py-12 text-center text-sm text-[#71717A]">
              <p className="mb-3">Ачааллаж чадсангүй.</p>
              <Button variant="outline" onClick={() => { setLoading(true); load(tab); }}>
                Дахин оролдох
              </Button>
            </div>
          ) : reviews.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[#D4D4D8] py-14 text-center text-sm text-[#71717A]">
              {tab === "pending" ? "Шалгах сэтгэгдэл алга." : "Зөвшөөрсөн сэтгэгдэл алга."}
            </div>
          ) : (
            <ul className="flex flex-col gap-3">
              {reviews.map((r) => (
                <li key={r._id} className="flex flex-col gap-3 rounded-lg border border-[#E4E4E7] p-4 sm:flex-row sm:items-start">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-[#71717A]">
                      {r.product?.foodName ?? "Устгагдсан бүтээгдэхүүн"} · {formatReviewDate(r.createdAt)}
                    </p>
                    <p className="mt-1 flex flex-wrap items-center gap-2 font-semibold">
                      {r.name}
                      {typeof r.rating === "number" && r.rating >= 1 && <Stars value={r.rating} />}
                    </p>
                    <p className="mt-1 text-sm break-words whitespace-pre-line text-[#3F3F46]">{r.text}</p>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-2">
                    {r.status === "pending" ? (
                      <Button size="sm" disabled={!!busyId} onClick={() => setStatus(r, "approved")}>
                        <Check className="size-4" /> Зөвшөөрөх
                      </Button>
                    ) : (
                      <Button size="sm" variant="outline" disabled={!!busyId} onClick={() => setStatus(r, "pending")}>
                        <EyeOff className="size-4" /> Нуух
                      </Button>
                    )}
                    <Button
                      size="icon"
                      variant="outline"
                      aria-label="Устгах"
                      disabled={!!busyId}
                      onClick={() => remove(r)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
