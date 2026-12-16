import { Input } from "@/components/ui/input";
import type { StockForm, StockMode } from "./stock-form";

const MODES: { value: StockMode; label: string; hint: string }[] = [
  { value: "available", label: "Бэлэн байгаа (тоо хөтлөхгүй)", hint: "Захиалгын тоо хязгаарлахгүй." },
  { value: "counted", label: "Үлдэгдэл тоотой", hint: "Захиалга бүрд өөрөө хасагдана. 0 болоход «Дууссан» гэж гарна." },
  { value: "out", label: "Дууссан", hint: "Захиалах боломжгүй болно." },
  { value: "preorder", label: "Урьдчилсан захиалга", hint: "Бараа ирэхээс өмнө захиалга авна." },
];

type Props = { value: StockForm; onChange: (value: StockForm) => void; error?: string | null };

export const StockFields = ({ value, onChange, error }: Props) => (
  <div className="flex w-full max-w-[288px] flex-col gap-2">
    <select
      id="stock-mode"
      value={value.mode}
      onChange={(e) => onChange({ ...value, mode: e.target.value as StockMode })}
      className="h-9 w-full rounded-md border border-input bg-white px-3 text-sm"
    >
      {MODES.map((m) => (
        <option key={m.value} value={m.value}>
          {m.label}
        </option>
      ))}
    </select>
    {value.mode === "counted" && (
      <Input
        id="stock-count"
        type="number"
        inputMode="numeric"
        min={0}
        step={1}
        value={value.count}
        aria-label="Үлдэгдлийн тоо"
        placeholder="Хэдэн ширхэг байгаа"
        onChange={(e) => onChange({ ...value, count: e.target.value })}
      />
    )}
    {value.mode === "preorder" && (
      <Input
        id="preOrderPrice"
        type="number"
        inputMode="numeric"
        value={value.preOrderPrice}
        aria-label="Урьдчилсан захиалгын үнэ (₮)"
        placeholder="Хямдралтай үнэ (заавал биш)"
        onChange={(e) => onChange({ ...value, preOrderPrice: e.target.value })}
      />
    )}
    {error ? (
      <p role="alert" className="text-sm text-red-500">{error}</p>
    ) : (
      <p className="text-xs text-[#71717A]">{MODES.find((m) => m.value === value.mode)?.hint}</p>
    )}
  </div>
);
