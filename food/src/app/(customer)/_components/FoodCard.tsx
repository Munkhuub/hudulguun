import { Plus } from "lucide-react";
import { ProductDescription } from "@/components/ProductDescription";
import { ProductImage } from "@/components/ProductImage";
import { PriceTag } from "@/components/PriceTag";
import { getContent, getPhotoAlt } from "@/lib/product-content";
import { AddToCard } from "./AddToCard";
import { FoodsType } from "./Foods";

type FoodCardProps = {
  food: FoodsType;
};

// For products without card copy: the first line of the description, without markdown marks.
const firstLine = (text: string) => text.replace(/[#*_>`]+/g, "").trim().split("\n")[0];

export const FoodCard = ({ food }: FoodCardProps) => {
  const content = getContent(food._id);

  return (
    <article className="group flex h-full w-full flex-col overflow-hidden rounded-2xl bg-white">
      <div className="relative aspect-square w-full overflow-hidden bg-white">
        <ProductImage
          src={food.image}
          alt={getPhotoAlt(food)}
          fill
          sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
      </div>

      <div className="flex flex-1 flex-col gap-2 p-5">
        {content && (
          <ul className="flex flex-wrap gap-1.5" aria-label="Хөгжүүлэх чадвар">
            {content.tags.map((tag) => (
              <li key={tag} className="rounded-full bg-[#1E2643]/7 px-2.5 py-1 text-xs font-semibold text-[#1E2643]/80">
                {tag}
              </li>
            ))}
          </ul>
        )}
        <h3 className="text-lg leading-snug font-semibold">{food.foodName}</h3>
        <p className="text-sm text-[#1E2643]/70">{content?.summary ?? firstLine(food.ingredients)}</p>
        {content?.benefit && <p className="text-sm font-medium text-[#1E2643]">{content.benefit}</p>}
        {content && (
          <p className="text-sm text-[#1E2643]/70">
            Нас: <span className="font-semibold text-[#1E2643]">{content.age}</span>
          </p>
        )}

        <div className="mt-auto pt-1">
          <PriceTag product={food} className="text-lg font-semibold" />
          <AddToCard food={food} />
          <details className="group/more mt-3">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-center gap-1.5 text-sm font-semibold text-[#1E2643] [&::-webkit-details-marker]:hidden">
              Дэлгэрэнгүй
              <Plus className="size-4 transition-transform duration-200 group-open/more:rotate-45" aria-hidden />
            </summary>
            <div className="border-t border-[#1E2643]/10 pt-4">
              <ProductDescription text={food.ingredients} />
            </div>
          </details>
        </div>
      </div>
    </article>
  );
};
