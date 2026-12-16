import { LOW_STOCK, stockLeft, type Stocked } from "@/lib/stock";

/** Бэлэн байгаа / Үлдэгдэл: N ш / Дууссан / Урьдчилсан захиалга */
export const StockBadge = ({ product, className = "" }: { product: Stocked; className?: string }) => {
  const left = stockLeft(product);
  const [text, color] = product.isPreOrder
    ? ["Урьдчилсан захиалга", "bg-[#FFE9E0] text-[#A63A12]"]
    : left === null
      ? ["Бэлэн байгаа", "bg-[#E3F6EC] text-[#0F6B3F]"]
      : left === 0
        ? ["Дууссан", "bg-[#1E2643]/10 text-[#1E2643]"]
        : [`Үлдэгдэл: ${left} ш`, left <= LOW_STOCK ? "bg-[#FFF1D6] text-[#8A4B00]" : "bg-[#E3F6EC] text-[#0F6B3F]"];
  return (
    <span className={`inline-flex w-fit rounded-full px-2.5 py-1 font-sans text-xs font-semibold ${color} ${className}`}>
      {text}
    </span>
  );
};
