import { ProductImage } from "@/components/ProductImage";
import { VARIANT_SWATCHES, formatPrice } from "@/lib/brand";
import { AddToCard } from "./AddToCard";
import { FoodsType } from "./Foods";

type FoodCardProps = {
  food: FoodsType;
};

export const FoodCard = ({ food }: FoodCardProps) => {
  const swatches = (food.variants ?? []).filter((v) => VARIANT_SWATCHES[v]);

  return (
    <article className="group flex h-full w-full flex-col">
      <div className="relative aspect-square w-full overflow-hidden rounded-[1.5rem] bg-[#F5F0E6]">
        <ProductImage
          src={food.image}
          alt={food.foodName}
          fill
          sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
      </div>

      <div className="flex flex-1 flex-col gap-1.5 pt-4">
        {swatches.length > 0 && (
          <ul className="mb-1 flex flex-wrap gap-2" aria-label="Өнгөний сонголт">
            {swatches.map((v) => (
              <li
                key={v}
                title={v}
                className="flex h-6 items-center overflow-hidden rounded-full ring-1 ring-[#282A3C]/15"
              >
                {VARIANT_SWATCHES[v].map((c) => (
                  <span key={c} className="h-full w-2" style={{ backgroundColor: c }} />
                ))}
                <span className="sr-only">{v}</span>
              </li>
            ))}
          </ul>
        )}
        <h3 className="font-display text-lg leading-snug font-semibold">{food.foodName}</h3>
        <p className="line-clamp-2 text-sm text-[#282A3C]/65">{food.ingredients}</p>
        <p className="mt-auto pt-1 text-lg font-bold">{formatPrice(food.price)}</p>
        <AddToCard food={food} />
      </div>
    </article>
  );
};
