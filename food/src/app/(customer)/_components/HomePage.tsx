"use client";

import { Header } from "./Header";
import { HeroBanner } from "./HeroBanner";
import type { Banner } from "@/lib/banner";
import { Categories } from "./Categories";
import { Footer } from "./Footer";
import { useEffect, useState } from "react";
import { Foods } from "./Foods";
import {
  BenefitStrip,
  ContactBand,
  Faq,
  HowToUse,
  PlayWays,
  Safety,
  Story,
} from "./HomeSections";
import { api } from "@/axios";
import {
  CategoriesSkeleton,
  CategorySkeleton,
} from "./CategorySkeleton";

export type CategoryType = {
  categoryName: string;
  _id: string;
};

export function HomePage({ banner }: { banner: Banner | null }) {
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
        <BenefitStrip />

        <div id="products" className="scroll-mt-16" />
        {loading ? (
          <div role="status" aria-label="Ачааллаж байна">
            <CategoriesSkeleton />
            <CategorySkeleton />
          </div>
        ) : loadError ? (
          <div className="px-4 py-16 text-center">
            <p className="mb-4 text-[#282A3C]/70">
              Бүтээгдэхүүн ачааллаж чадсангүй. Түр хүлээгээд дахин оролдоно уу.
            </p>
            <button
              onClick={getCategories}
              className="h-11 rounded-full bg-[#282A3C] px-6 text-sm font-semibold text-[#FFFDF5] hover:bg-[#1c1d2b]"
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

        <Story />
        <HowToUse />
        <PlayWays />
        <Safety />
        <Faq />
        <ContactBand />
        <Footer />
      </div>
    </div>
  );
}
