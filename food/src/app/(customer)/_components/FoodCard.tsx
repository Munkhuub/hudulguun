"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { ProductDescription } from "@/components/ProductDescription";
import { ProductImage } from "@/components/ProductImage";
import { ProductReviews } from "@/components/ProductReviews";
import { PriceTag } from "@/components/PriceTag";
import { StockBadge } from "@/components/StockBadge";
import { formatPrice } from "@/lib/brand";
import { getPhotoAlt, getReviewGroup } from "@/lib/product-content";
import { useProductContent } from "@/components/SiteContentProvider";
import { getPrice } from "@/lib/price";
import { AddToCard } from "./AddToCard";
import { FoodsType } from "./Foods";

type FoodCardProps = {
  food: FoodsType;
};

// For products without card copy: the first line of the description, without markdown marks.
const firstLine = (text: string) => text.replace(/[#*_>`]+/g, "").trim().split("\n")[0];

export const FoodCard = ({ food }: FoodCardProps) => {
  const content = useProductContent()(food._id);
  // Comments load only once the shopper opens "Дэлгэрэнгүй".
  const [moreOpen, setMoreOpen] = useState(false);
  const faq = content?.faq && [
    ...content.faq.filter((f) => f.q.trim()),
    { q: "Үнэ хэд вэ?", a: formatPrice(getPrice(food).current) },
  ];

  return (
    <article className="group flex h-full w-full flex-col overflow-hidden rounded-2xl bg-white">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-white sm:aspect-square">
        <ProductImage
          src={food.image}
          alt={getPhotoAlt(food)}
          fill
          sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
          className="object-contain transition-transform duration-500 group-hover:scale-[1.04] sm:object-cover"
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
          <div className="flex flex-wrap items-center justify-between gap-2">
            <PriceTag product={food} className="text-lg font-semibold" />
            <StockBadge product={food} />
          </div>
          <AddToCard food={food} />
          <details className="group/more mt-3" onToggle={(e) => e.currentTarget.open && setMoreOpen(true)}>
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-center gap-1.5 text-sm font-semibold text-[#1E2643] [&::-webkit-details-marker]:hidden">
              Дэлгэрэнгүй
              <Plus className="size-4 transition-transform duration-200 group-open/more:rotate-45" aria-hidden />
            </summary>
            <div className="border-t border-[#1E2643]/10 pt-4">
              <ProductDescription text={food.ingredients} />
              {faq && (
                <div className="mt-5">
                  <p className="text-sm font-semibold text-[#1E2643]">Түгээмэл асуулт</p>
                  <div className="mt-2 border-t border-[#1E2643]/10">
                    {faq.map((f) => (
                      <details key={f.q} className="group/q border-b border-[#1E2643]/10">
                        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 py-2 text-sm font-medium text-[#1E2643] [&::-webkit-details-marker]:hidden">
                          {f.q}
                          <Plus className="size-4 shrink-0 transition-transform duration-200 group-open/q:rotate-45" aria-hidden />
                        </summary>
                        <p className="pb-3 text-sm whitespace-pre-line text-[#1E2643]/70">{f.a}</p>
                      </details>
                    ))}
                  </div>
                </div>
              )}
              {moreOpen && <ProductReviews productId={food._id} groupIds={getReviewGroup(food._id)} />}
            </div>
          </details>
        </div>
      </div>
    </article>
  );
};
