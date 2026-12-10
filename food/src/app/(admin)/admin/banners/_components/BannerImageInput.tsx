"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, XIcon } from "lucide-react";
import { toast } from "sonner";
import { MAX_UPLOAD_MB, uploadImageToCloudinary } from "@/lib/cloudinary";

type Props = {
  label: string;
  hint: string;
  value: string;
  onChange: (url: string) => void;
  onUploadingChange?: (uploading: boolean) => void;
  aspect: string; // tailwind aspect class for the preview
  required?: boolean;
};

export const BannerImageInput = ({ label, hint, value, onChange, onUploadingChange, aspect, required }: Props) => {
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const setBusy = (b: boolean) => {
    setUploading(b);
    onUploadingChange?.(b);
  };

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow re-selecting the same file
    if (!file) return;

    setBusy(true);
    try {
      onChange(await uploadImageToCloudinary(file));
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      toast.error(
        msg === "too-large"
          ? `Зураг ${MAX_UPLOAD_MB}MB-аас бага байх ёстой`
          : msg === "not-image"
            ? "Зөвхөн зураг оруулна уу"
            : "Зураг хуулж чадсангүй. Дахин оролдоно уу."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <p className="mb-1 text-sm font-medium">
        {label} {required && <span className="text-red-600">*</span>}
      </p>
      <p className="mb-2 text-xs text-[#71717A]">{hint}</p>

      <div className={`relative w-full overflow-hidden rounded-lg border border-dashed border-[#D4D4D8] bg-[#F4F4F5] ${aspect}`}>
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element -- admin preview of an arbitrary uploaded URL
          <img src={value} alt={label} className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-sm text-[#71717A] hover:bg-[#E4E4E7]"
          >
            <ImagePlus className="size-6" />
            Зураг сонгох
          </button>
        )}

        {value && !uploading && (
          <div className="absolute top-2 right-2 flex gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="h-8 rounded-full bg-white px-3 text-xs font-medium shadow hover:bg-gray-100"
            >
              Солих
            </button>
            {!required && (
              <button
                type="button"
                onClick={() => onChange("")}
                aria-label="Зураг устгах"
                className="flex size-8 items-center justify-center rounded-full bg-white shadow hover:bg-gray-100"
              >
                <XIcon className="size-4" />
              </button>
            )}
          </div>
        )}

        {uploading && (
          <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/40 text-sm font-medium text-white">
            <Loader2 className="size-4 animate-spin" /> Хуулж байна...
          </div>
        )}
      </div>

      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
    </div>
  );
};
