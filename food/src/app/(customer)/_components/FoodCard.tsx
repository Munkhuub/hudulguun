import { ProductImage } from "@/components/ProductImage";
import { PriceTag } from "@/components/PriceTag";
import { VARIANT_SWATCHES } from "@/lib/brand";
import { AddToCard } from "./AddToCard";
import { FoodsType } from "./Foods";

type FoodCardProps = {
  food: FoodsType;
};

export const FoodCard = ({ food }: FoodCardProps) => {
  const swatches = (food.variants ?? []).filter((v) => VARIANT_SWATCHES[v]);

  return (
    <article className="group flex h-full w-full flex-col overflow-hidden rounded-2xl bg-white">
      <div className="relative aspect-square w-full overflow-hidden bg-white">
        <ProductImage
          src={food.image}
          alt={food.foodName}
          fill
          sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-5">
        {swatches.length > 0 && (
          <ul className="mb-1 flex flex-wrap gap-2" aria-label="Өнгөний сонголт">
            {swatches.map((v) => (
              <li
                key={v}
                title={v}
                className="flex h-6 items-center overflow-hidden rounded-full ring-1 ring-[#1E2643]/15"
              >
                {VARIANT_SWATCHES[v].map((c) => (
                  <span key={c} className="h-full w-2" style={{ backgroundColor: c }} />
                ))}
                <span className="sr-only">{v}</span>
              </li>
            ))}
          </ul>
        )}
        <h3 className="text-lg leading-snug font-semibold">{food.foodName}</h3>
        {/* Descriptions may contain markdown; show plain text in the short preview. */}
        <p className="line-clamp-2 text-sm text-[#1E2643]/65">{food.ingredients.replace(/[#*_>`]+/g, "").trim()}</p>
        <PriceTag product={food} className="mt-auto pt-1 text-lg font-semibold" />
        <AddToCard food={food} />
      </div>
    </article>
  );
};
