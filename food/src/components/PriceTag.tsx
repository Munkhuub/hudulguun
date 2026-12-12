import { formatPrice } from "@/lib/brand";
import { getPrice, type Priced } from "@/lib/price";

/** Current price, plus the crossed-out regular price and a label while pre-order is on. */
export const PriceTag = ({ product, className = "" }: { product: Priced; className?: string }) => {
  const { current, regular } = getPrice(product);
  return (
    <div className={`flex flex-wrap items-center gap-x-2 gap-y-1 ${className}`}>
      <span>{formatPrice(current)}</span>
      {regular !== null && (
        <>
          <s className="text-sm font-normal text-[#1E2643]/60">
            <span className="sr-only">Үндсэн үнэ </span>
            {formatPrice(regular)}
          </s>
          <span className="rounded-full bg-[#FFE9E0] px-2.5 py-1 font-sans text-xs font-semibold text-[#A63A12]">
            Урьдчилсан захиалга
          </span>
        </>
      )}
    </div>
  );
};
