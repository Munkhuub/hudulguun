import { formatPrice } from "@/lib/brand";
import { getPrice, type Priced } from "@/lib/price";

/** Current price, plus the crossed-out regular price while a pre-order discount is on. */
export const PriceTag = ({ product, className = "" }: { product: Priced; className?: string }) => {
  const { current, regular } = getPrice(product);
  return (
    <div className={`flex flex-wrap items-center gap-x-2 gap-y-1 ${className}`}>
      <span>{formatPrice(current)}</span>
      {regular !== null && (
        <s className="text-sm font-normal text-[#1E2643]/60">
          <span className="sr-only">Үндсэн үнэ </span>
          {formatPrice(regular)}
        </s>
      )}
    </div>
  );
};
