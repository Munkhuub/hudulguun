"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/axios";
import { BANNER_DESKTOP, BANNER_MOBILE, type Banner } from "@/lib/banner";
import { BannerImageInput } from "./BannerImageInput";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Banner to edit; null = create a new one. */
  banner: Banner | null;
  onSaved: () => void;
};

const empty = { image: "", mobileImage: "", alt: "", link: "", isActive: true };

// Mirrors the API's check: same-site path/anchor or http(s) URL.
const isValidLink = (s: string) => !s || /^(\/(?!\/)|#)\S*$/.test(s) || /^https?:\/\/\S+$/.test(s);

export const BannerForm = ({ open, onOpenChange, banner, onSaved }: Props) => {
  const [form, setForm] = useState(empty);
  const [uploads, setUploads] = useState(0);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(
      banner
        ? {
            image: banner.image,
            mobileImage: banner.mobileImage ?? "",
            alt: banner.alt ?? "",
            link: banner.link ?? "",
            isActive: banner.isActive,
          }
        : empty
    );
  }, [open, banner]);

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((f) => ({ ...f, [k]: v }));
  const trackUpload = (busy: boolean) => setUploads((n) => n + (busy ? 1 : -1));

  const linkInvalid = !isValidLink(form.link.trim());
  const canSave = !!form.image && !linkInvalid && uploads === 0 && !saving;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSave) return;
    setSaving(true);
    const body = {
      ...form,
      alt: form.alt.trim(),
      link: form.link.trim(),
    };
    try {
      if (banner) await api.patch(`/banners/${banner._id}`, body);
      else await api.post("/banners", body);
      toast.success(banner ? "Баннер шинэчлэгдлээ" : "Баннер нэмэгдлээ");
      onOpenChange(false);
      onSaved();
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      toast.error(status === 409 ? "Баннерын тоо дээд хязгаарт хүрсэн байна" : "Хадгалж чадсангүй. Дахин оролдоно уу.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !saving && onOpenChange(o)}>
      <DialogContent className="max-h-[92vh] w-[calc(100%-2rem)] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{banner ? "Баннер засах" : "Баннер нэмэх"}</DialogTitle>
          <DialogDescription>Нүүр хуудасны хамгийн дээд хэсэгт харагдана.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
            <BannerImageInput
              label="Компьютер / таблет"
              hint={`${BANNER_DESKTOP.width}×${BANNER_DESKTOP.height}px`}
              value={form.image}
              onChange={(url) => set("image", url)}
              onUploadingChange={trackUpload}
              aspect="aspect-[12/5]"
              required
            />
            <BannerImageInput
              label="Утас (заавал биш)"
              hint={`${BANNER_MOBILE.width}×${BANNER_MOBILE.height}px`}
              value={form.mobileImage}
              onChange={(url) => set("mobileImage", url)}
              onUploadingChange={trackUpload}
              aspect="aspect-[4/5]"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="b-link">Холбоос (заавал биш)</Label>
              <Input
                id="b-link"
                maxLength={500}
                value={form.link}
                onChange={(e) => set("link", e.target.value)}
                placeholder="/#products"
                aria-invalid={linkInvalid}
              />
              {linkInvalid ? (
                <p className="text-xs text-red-600">“/”, “#” эсвэл “https://”-ээр эхэлнэ</p>
              ) : (
                <p className="text-xs text-[#71717A]">Баннер дээр дарахад энд очно</p>
              )}
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="b-alt">Зургийн тайлбар (заавал биш)</Label>
              <Input
                id="b-alt"
                maxLength={160}
                value={form.alt}
                onChange={(e) => set("alt", e.target.value)}
                placeholder="Мэдрэхүйн матт — урьдчилсан захиалга"
              />
              <p className="text-xs text-[#71717A]">Сайт дээр харагдахгүй (Google, хараагүй хэрэглэгчдэд)</p>
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.isActive} onChange={(e) => set("isActive", e.target.checked)} className="size-4" />
            Нүүр хуудсанд харуулах (одоо харагдаж буй баннер нуугдана)
          </label>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>
              Болих
            </Button>
            <Button type="submit" disabled={!canSave}>
              {saving ? "Хадгалж байна..." : uploads > 0 ? "Зураг хуулж байна..." : "Хадгалах"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
