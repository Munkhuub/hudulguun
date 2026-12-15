"use client";

import { Header } from "./Header";
import { HeroBanner } from "./HeroBanner";
import type { Banner } from "@/lib/banner";
import { Categories, CategoryBar, type CategoryInfo } from "./Categories";
import { Footer } from "./Footer";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Foods, type FoodsType } from "./Foods";
import { Faq, FounderStory, HowToUse, PlayWays, Safety, Story } from "./HomeSections";
import { PlayIdeas } from "./PlayIdeas";
import type { HomePrice } from "@/lib/price";
import { api } from "@/axios";
import { getPhotoAlt } from "@/lib/product-content";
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
  const [products, setProducts] = useState<FoodsType[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const getCategories = async () => {
    try {
      setLoading(true);
      setLoadError(false);
      // Categories and all products in one go: the tiles need counts and a picture.
      const [cats, foods] = await Promise.all([api.get("/category"), api.get("/food")]);
      setCategory(cats.data.categories ?? []);
      setProducts(foods.data.food ?? []);
    } catch (error) {
      // warn, not error: the Next dev overlay pops up on console.error
      console.warn("Error fetching categories:", error);
      setCategory([]);
      setProducts([]);
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getCategories();
  }, []);

  const byCategory = useMemo(() => {
    const map: Record<string, FoodsType[]> = {};
    for (const p of products) {
      const id = p.category?._id;
      if (id) (map[id] ??= []).push(p);
    }
    return map;
  }, [products]);

  // Only categories that have something to buy.
  const categoryInfo: CategoryInfo[] = useMemo(
    () =>
      category
        .filter((c) => byCategory[c._id]?.length)
        .map((c) => {
          const first = byCategory[c._id][0];
          return { ...c, count: byCategory[c._id].length, image: first?.image, imageAlt: first ? getPhotoAlt(first) : undefined };
        }),
    [category, byCategory]
  );
  const total = categoryInfo.reduce((n, c) => n + c.count, 0);

  const selectCategory = useCallback((id: string, scroll = false) => {
    setSelectedCategory(id);
    if (!scroll) return;
    requestAnimationFrame(() => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      document.getElementById("product-list")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    });
  }, []);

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
              categories={categoryInfo}
              total={total}
              selectedCategory={selectedCategory}
              onSelect={selectCategory}
            />
            <CategoryBar
              categories={categoryInfo}
              total={total}
              selectedCategory={selectedCategory}
              onSelect={selectCategory}
            />

            <div id="product-list" className="scroll-mt-32">
              {categoryInfo
                .filter((c) => selectedCategory === "" || selectedCategory === c._id)
                .map((c) => (
                  <Foods
                    key={c._id}
                    categoryId={c._id}
                    categoryName={c.categoryName}
                    products={byCategory[c._id]}
                    showTitle={selectedCategory === "" && categoryInfo.length > 1}
                  />
                ))}
              {total === 0 && (
                <p className="mx-5 mt-10 rounded-2xl bg-white px-4 py-12 text-center text-[#1E2643]/60">
                  Одоогоор бүтээгдэхүүн алга.
                </p>
              )}
            </div>
          </>
        )}
        </section>

        <Story />
        <PlayIdeas />
        <HowToUse />
        <PlayWays prices={prices} />
        <Safety />
        <FounderStory />
        <Faq />
        <Footer />
      </div>
    </div>
  );
}
