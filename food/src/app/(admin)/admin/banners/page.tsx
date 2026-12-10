"use client";

import { useCallback, useEffect, useState } from "react";
import { Eye, EyeOff, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/axios";
import { Button } from "@/components/ui/button";
import { type Banner } from "@/lib/banner";
import { BannerForm } from "./_components/BannerForm";

export default function BannersPage() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Banner | null>(null);

  const load = useCallback(async () => {
    try {
      setLoadError(false);
      const { data } = await api.get("/banners/all");
      setBanners(Array.isArray(data?.banners) ? data.banners : []);
    } catch {
      setLoadError(true);
      toast.error("Баннер ачааллаж чадсангүй");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (b: Banner) => {
    setEditing(b);
    setFormOpen(true);
  };

  const toggleActive = async (b: Banner) => {
    setBusyId(b._id);
    try {
      await api.patch(`/banners/${b._id}`, { isActive: !b.isActive });
      toast.success(b.isActive ? "Нуугдлаа — үндсэн баннер харагдана" : "Нүүр хуудсанд харагдана");
      await load();
    } catch {
      toast.error("Өөрчилж чадсангүй");
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (b: Banner) => {
    if (!window.confirm("Энэ баннерыг устгах уу?")) return;
    setBusyId(b._id);
    try {
      await api.delete(`/banners/${b._id}`);
      toast.success("Устгагдлаа");
      await load();
    } catch {
      toast.error("Устгаж чадсангүй");
    } finally {
      setBusyId(null);
    }
  };

  const activeCount = banners.filter((b) => b.isActive).length;

  return (
    <div className="flex min-h-screen w-full flex-col gap-6 bg-[#E4E4E7] px-4 pt-16 pb-12 lg:px-10 lg:pt-6">
      <div className="rounded-lg bg-white p-4 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold">Нүүр баннер</h1>
            <p className="mt-1 max-w-xl text-sm text-[#71717A]">
              Нүүр хуудасны хамгийн дээд хэсэгт нэг баннер харагдана. Өөр баннер харуулбал одоогийнх
              автоматаар нуугдана. Баннер харуулаагүй үед үндсэн баннер гарна. Өөрчлөлт ~30 секундын дотор
              сайтад гарна.
            </p>
          </div>
          <Button onClick={openCreate} className="rounded-full">
            <Plus className="size-4" /> Баннер нэмэх
          </Button>
        </div>

        <div className="mt-6">
          {loading ? (
            <div className="flex flex-col gap-3" aria-busy="true">
              {[0, 1].map((i) => (
                <div key={i} className="h-28 animate-pulse rounded-lg bg-[#F4F4F5]" />
              ))}
            </div>
          ) : loadError ? (
            <div className="py-12 text-center text-sm text-[#71717A]">
              <p className="mb-3">Ачааллаж чадсангүй.</p>
              <Button variant="outline" onClick={() => { setLoading(true); load(); }}>
                Дахин оролдох
              </Button>
            </div>
          ) : banners.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[#D4D4D8] py-14 text-center text-sm text-[#71717A]">
              Баннер алга. “Баннер нэмэх” дарж эхний баннераа оруулна уу.
            </div>
          ) : (
            <>
              <p className="mb-3 text-xs text-[#71717A]">
                Нийт {banners.length} · {activeCount ? "1 баннер харагдаж байна" : "Үндсэн баннер харагдаж байна"}
              </p>
              <ul className="flex flex-col gap-3">
                {banners.map((b) => {
                  return (
                    <li
                      key={b._id}
                      className={`flex flex-col gap-4 rounded-lg border border-[#E4E4E7] p-3 sm:flex-row sm:items-center ${
                        b.isActive ? "" : "opacity-60"
                      }`}
                    >
                      <div className="flex shrink-0 gap-2">
                        <div className="relative aspect-[12/5] w-48 overflow-hidden rounded-md bg-[#F4F4F5] sm:w-56">
                          {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnail */}
                          <img src={b.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
                        </div>
                        {b.mobileImage && (
                          <div className="relative aspect-[4/5] w-[56px] overflow-hidden rounded-md bg-[#F4F4F5] sm:w-[75px]">
                            {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnail */}
                            <img src={b.mobileImage} alt="" className="absolute inset-0 h-full w-full object-cover" />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                                                    <span
                            className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                              b.isActive ? "bg-green-100 text-green-800" : "bg-[#F4F4F5] text-[#52525B]"
                            }`}
                          >
                            {b.isActive ? "Харагдаж байна" : "Нуусан"}
                          </span>
                        </div>
                        <p className="mt-1 truncate font-medium">{b.alt || <span className="text-[#A1A1AA]">Тайлбаргүй</span>}</p>
                        {b.link && <p className="truncate text-xs text-[#71717A]">→ {b.link}</p>}
                      </div>

                      <div className="flex shrink-0 flex-wrap gap-1">
                        <Button size="icon" variant="outline" aria-label={b.isActive ? "Нуух" : "Харуулах"} disabled={!!busyId} onClick={() => toggleActive(b)}>
                          {b.isActive ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                        </Button>
                        <Button size="icon" variant="outline" aria-label="Засах" disabled={!!busyId} onClick={() => openEdit(b)}>
                          <Pencil className="size-4" />
                        </Button>
                        <Button size="icon" variant="outline" aria-label="Устгах" disabled={!!busyId} onClick={() => remove(b)} className="text-red-600 hover:text-red-700">
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>
      </div>

      <BannerForm open={formOpen} onOpenChange={setFormOpen} banner={editing} onSaved={load} />
    </div>
  );
}
