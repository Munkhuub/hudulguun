"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, Loader2, RotateCcw, XIcon } from "lucide-react";
import { toast } from "sonner";
import imageLoader from "@/lib/image-loader";
import { MAX_UPLOAD_MB, uploadImageToCloudinary } from "@/lib/cloudinary";

type Props = {
  label: string;
  hint: string;
  value: string;
  onChange: (url: string) => void;
  onUploadingChange?: (uploading: boolean) => void;
  aspect: string; // tailwind aspect class for the preview
  required?: boolean;
  /** Built-in photo to go back to; without one the photo can simply be removed. */
  defaultValue?: string;
  /** Show the whole picture instead of cropping it to the preview shape. */
  contain?: boolean;
};

export const BannerImageInput = ({ label, hint, value, onChange, onUploadingChange, aspect, required, defaultValue = "", contain }: Props) => {
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // The form may be edited while the file uploads: hand the URL to the current onChange, not the
  // one from when the file was picked, and to nobody if this field is gone.
  const latestOnChange = useRef<Props["onChange"] | null>(onChange);
  useEffect(() => {
    latestOnChange.current = onChange;
  }, [onChange]);
  useEffect(() => () => {
    latestOnChange.current = null;
  }, []);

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
      const url = await uploadImageToCloudinary(file);
      latestOnChange.current?.(url);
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

      <div className={`relative w-full overflow-hidden rounded-lg border border-dashed border-[#D4D4D8] ${/\bbg-/.test(aspect) ? "" : "bg-[#F4F4F5]"} ${aspect}`}>
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element -- admin preview of an arbitrary uploaded URL
          <img src={imageLoader({ src: value, width: 1080 })} alt={label} className={`absolute inset-0 h-full w-full ${contain ? "object-contain p-3" : "object-cover"}`} />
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
            {!required && value !== defaultValue && (
              <button
                type="button"
                onClick={() => onChange(defaultValue)}
                aria-label={defaultValue ? "Анхны зураг руу буцаах" : "Зураг устгах"}
                title={defaultValue ? "Анхны зураг руу буцаах" : "Зураг устгах"}
                className="flex size-8 items-center justify-center rounded-full bg-white shadow hover:bg-gray-100"
              >
                {defaultValue ? <RotateCcw className="size-4" /> : <XIcon className="size-4" />}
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
