"use client";

import { Header } from "./Header";
import { HeroBanner } from "./HeroBanner";
import type { Banner } from "@/lib/banner";
import { Categories } from "./Categories";
import { Footer } from "./Footer";
import { useEffect, useState } from "react";
import { Foods } from "./Foods";
import { Faq, FounderStory, HowToUse, PlayWays, Safety, Story } from "./HomeSections";
import { PlayIdeas } from "./PlayIdeas";
import type { HomePrice } from "@/lib/price";
import { api } from "@/axios";
import {
  CategoriesSkeleton,
  CategorySkeleton,
} from "./CategorySkeleton";

export type CategoryType = {
  categoryName: string;
  _id: string;
};

export function HomePage({ banner, prices }: { banner: Banner | null; prices: HomePrice[] }) {
  const [category, setCategory] = useState<CategoryType[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const getCategories = async () => {
    try {
      setLoading(true);
      setLoadError(false);
      const response = await api.get("/category");
      setCategory(response.data.categories ?? []);
    } catch (error) {
      // warn, not error: the Next dev overlay pops up on console.error
      console.warn("Error fetching categories:", error);
      setCategory([]);
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getCategories();
  }, []);

  const handleAllDishesClick = () => {
    setSelectedCategory("");
  };

  return (
    <div className="w-full">
      <div className="w-full mx-auto relative">
        <Header />
        <HeroBanner banner={banner} />
        <section id="products" aria-label="Бүтээгдэхүүн" className="scroll-mt-16 bg-[#F6F6F6] pb-12 sm:pb-20">
        {loading ? (
          <div role="status" aria-label="Ачааллаж байна">
            <CategoriesSkeleton />
            <CategorySkeleton />
          </div>
        ) : loadError ? (
          <div className="px-4 pt-20 pb-8 text-center">
            <p className="mb-4 text-[#1E2643]/70">
              Бүтээгдэхүүн ачааллаж чадсангүй. Түр хүлээгээд дахин оролдоно уу.
            </p>
            <button
              onClick={getCategories}
              className="h-11 rounded-full bg-[#1E2643] px-6 text-sm font-semibold text-[#FFFFFF] hover:bg-[#141A30]"
            >
              Дахин оролдох
            </button>
          </div>
        ) : (
          <>
            <Categories
              setSelectedCategory={setSelectedCategory}
              category={category}
              selectedCategory={selectedCategory}
              handleAllDishesClick={handleAllDishesClick}
            />

            {category
              .filter((categories) => {
                if (selectedCategory === "") return true;
                return selectedCategory === categories._id;
              })
              .map((item) => (
                <div key={item._id}>
                  <Foods
                    categoryId={item._id}
                    categoryName={item.categoryName}
                    selectedCategory={selectedCategory}
                  />
                </div>
              ))}
          </>
        )}
        </section>

        <Story />
        <PlayIdeas />
        <HowToUse />
        <PlayWays prices={prices} />
        <Safety />
        <FounderStory />
        <Faq prices={prices} />
        <Footer />
      </div>
    </div>
  );
}
