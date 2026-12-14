import { useCallback, useEffect, useState } from "react";
import { FoodCard } from "./FoodCard";
import { api } from "@/axios";
import { CategorySkeleton } from "./CategorySkeleton";
import { useProductContent } from "@/components/SiteContentProvider";

export type FoodsType = {
  foodName: string;
  ingredients: string;
  image: string;
  category: { categoryName: string };
  price: number;
  preOrderPrice?: number | null;
  isPreOrder?: boolean;
  _id: string;
  variants?: string[];
};

type AppetizersType = {
  categoryId: string;
  categoryName: string;
  selectedCategory: string;
};

export const Foods = ({
  categoryId,
  categoryName,
  selectedCategory,
}: AppetizersType) => {
  const getContent = useProductContent();
  const [foods, setFoods] = useState<FoodsType[]>([]);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);

  const getFoods = useCallback(async () => {
    try {
      setLoading(true);
      setError(false);
      const response = await api.get(`/food?categoryId=${categoryId}`);
      const products: FoodsType[] = response.data.food || [];
      setFoods(products.map((p) => ({ ...p, foodName: getContent(p._id)?.name ?? p.foodName })));
    } catch (error) {
      console.error("Error fetching foods:", error);
      setError(true);
      setFoods([]);
    } finally {
      setLoading(false);
    }
  }, [categoryId, getContent]);

  useEffect(() => {
    getFoods();
  }, [getFoods]);

  // Real title + placeholder cards, so the section doesn't pop in late.
  if (loading) return <CategorySkeleton title={categoryName} />;

  if (!foods.length && !selectedCategory) return null;

  return (
    <section className="mx-auto w-full max-w-7xl px-5 pt-10 sm:px-6 lg:px-8">
      {selectedCategory === "" && (
        <h3 className="mb-4 text-base font-medium text-[#1E2643]/70">
          {categoryName}
        </h3>
      )}
      {error ? (
        <div className="rounded-2xl bg-white px-4 py-12 text-center">
          <p className="mb-4 text-[#1E2643]/70">Бүтээгдэхүүн ачааллаж чадсангүй</p>
          <button
            onClick={getFoods}
            className="h-11 rounded-full bg-[#1E2643] px-6 text-sm font-medium text-white hover:bg-[#141A30]"
          >
            Дахин оролдох
          </button>
        </div>
      ) : foods.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {foods.map((food) => (
            <FoodCard food={food} key={food._id} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl bg-white px-4 py-12 text-center text-[#1E2643]/60">
          Энэ ангилалд одоогоор бүтээгдэхүүн алга.
        </div>
      )}
    </section>
  );
};
