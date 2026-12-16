import { useMemo } from "react";
import { FoodCard } from "./FoodCard";
import { useProductContent } from "@/components/SiteContentProvider";

export type FoodsType = {
  foodName: string;
  ingredients: string;
  image: string;
  category: { categoryName: string; _id?: string };
  price: number;
  preOrderPrice?: number | null;
  isPreOrder?: boolean;
  /** Pieces left; null = not counted, 0 = sold out. */
  stock?: number | null;
  _id: string;
  variants?: string[];
};

type FoodsProps = {
  categoryId: string;
  categoryName: string;
  products: FoodsType[];
  /** In the "Бүгд" view each category gets its own heading. */
  showTitle: boolean;
};

/** One category's products. Data is loaded once by HomePage. */
export const Foods = ({ categoryId, categoryName, products, showTitle }: FoodsProps) => {
  const getContent = useProductContent();
  const items = useMemo(
    () => products.map((p) => ({ ...p, foodName: getContent(p._id)?.name ?? p.foodName })),
    [products, getContent]
  );

  if (!items.length) return null;

  return (
    <section
      id={`cat-${categoryId}`}
      aria-label={categoryName}
      className="mx-auto w-full max-w-7xl scroll-mt-32 px-5 pt-10 sm:px-6 lg:px-8"
    >
      {showTitle && (
        <h3 className="mb-4 flex items-baseline gap-2 text-lg font-semibold text-[#1E2643]">
          {categoryName}
          <span className="text-sm font-normal text-[#1E2643]/50">{items.length}</span>
        </h3>
      )}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
        {items.map((food) => (
          <FoodCard food={food} key={food._id} />
        ))}
      </div>
    </section>
  );
};
