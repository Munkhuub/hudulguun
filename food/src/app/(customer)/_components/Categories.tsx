"use client";

import { useEffect, useRef, useState } from "react";
import { CategoryType } from "@/app/page";
import { useSiteContent } from "@/components/SiteContentProvider";
import { ProductImage } from "@/components/ProductImage";

export type CategoryInfo = CategoryType & { count: number; image?: string; imageAlt?: string };

type CategoryProps = {
  categories: CategoryInfo[];
  total: number;
  selectedCategory: string;
  /** scroll: jump to the product list (phone tiles and the floating bar). */
  onSelect: (id: string, scroll?: boolean) => void;
};

const pill = (active: boolean) =>
  `flex h-10 shrink-0 items-center gap-2 rounded-full px-5 text-sm font-medium whitespace-nowrap transition-colors ${
    active ? "bg-[#1E2643] text-white" : "bg-white text-[#1E2643] hover:bg-[#1E2643]/5"
  }`;

const Count = ({ n, active }: { n: number; active: boolean }) => (
  <span className={`rounded-full px-1.5 text-xs ${active ? "bg-white/20" : "bg-[#1E2643]/7 text-[#1E2643]/70"}`}>{n}</span>
);

/** Section title, phone category tiles and the tablet/desktop pills. */
export const Categories = ({ categories, total, selectedCategory, onSelect }: CategoryProps) => {
  const { products } = useSiteContent();
  // A filter with a single category is noise — only show it when there's a choice.
  const showFilter = categories.length > 1;

  return (
    <div className="mx-auto w-full max-w-7xl px-5 pt-20 sm:px-6 sm:pt-24 lg:px-8">
      <h2 className="font-display text-center text-[2rem] leading-tight font-medium tracking-[-0.01em] sm:text-[2.75rem]">
        {products.title}
      </h2>
      <p className="mx-auto mt-4 max-w-2xl text-center text-base text-[#1E2643]/70 sm:text-lg">
        {products.lead}
      </p>

      {showFilter && (
        <>
          {/* Phone: one tile per category — picture, name, how many products. */}
          <div id="category-tiles" className="mt-8 sm:hidden">
            <div className="flex items-baseline justify-between">
              <p className="text-sm font-semibold text-[#1E2643]">Ангилал</p>
              {selectedCategory !== "" && (
                <button
                  type="button"
                  onClick={() => onSelect("", true)}
                  className="min-h-11 px-1 text-sm font-medium text-[#1E2643] underline underline-offset-4"
                >
                  Бүгдийг харах ({total})
                </button>
              )}
            </div>
            <ul className="mt-2 grid grid-cols-2 gap-3">
              {categories.map((c) => {
                const active = selectedCategory === c._id;
                return (
                  <li key={c._id}>
                    <button
                      type="button"
                      aria-pressed={active}
                      onClick={() => onSelect(active ? "" : c._id, true)}
                      className={`flex h-full w-full flex-col overflow-hidden rounded-2xl bg-white text-left transition-shadow ${
                        active ? "ring-2 ring-[#1E2643]" : "ring-1 ring-[#1E2643]/8"
                      }`}
                    >
                      <span className="relative block aspect-[4/3] w-full bg-white">
                        <ProductImage src={c.image} alt={c.imageAlt ?? c.categoryName} fill sizes="50vw" className="object-contain p-2" />
                      </span>
                      <span className="flex flex-1 flex-col gap-0.5 px-3 pt-1 pb-3">
                        <span className="text-sm leading-snug font-semibold text-[#1E2643]">{c.categoryName}</span>
                        <span className="text-xs text-[#1E2643]/60">{c.count} бүтээгдэхүүн</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="mt-8 hidden flex-wrap justify-center gap-2 sm:flex">
            <button type="button" aria-pressed={selectedCategory === ""} className={pill(selectedCategory === "")} onClick={() => onSelect("")}>
              Бүгд <Count n={total} active={selectedCategory === ""} />
            </button>
            {categories.map((c) => (
              <button
                key={c._id}
                type="button"
                aria-pressed={selectedCategory === c._id}
                className={pill(selectedCategory === c._id)}
                onClick={() => onSelect(c._id)}
              >
                {c.categoryName} <Count n={c.count} active={selectedCategory === c._id} />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

/**
 * Phone only: once the tiles are scrolled past, the categories stay pinned under the
 * header so the shopper can switch without scrolling back up. Hidden again after the
 * product list ends.
 */
export const CategoryBar = ({ categories, total, selectedCategory, onSelect }: CategoryProps) => {
  const [show, setShow] = useState(false);
  const rowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const tiles = document.getElementById("category-tiles");
      const list = document.getElementById("product-list");
      if (!tiles || !list || tiles.offsetParent === null) return setShow(false);
      // From the moment the list reaches the bar (header 64px + bar 56px) until it ends.
      const rect = list.getBoundingClientRect();
      setShow(rect.top < 140 && rect.bottom > 160);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [selectedCategory]); // the list changes length when the category changes

  // Keep the active chip in view inside the scrolling row.
  useEffect(() => {
    const active = rowRef.current?.querySelector<HTMLElement>("[aria-pressed=true]");
    active?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [selectedCategory, show]);

  if (categories.length < 2) return null;

  return (
    <nav
      aria-label="Ангилал"
      className={`fixed inset-x-0 top-16 z-30 border-b border-[#1E2643]/8 bg-[#F6F6F6]/95 backdrop-blur transition-all duration-200 sm:hidden ${
        show ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0"
      }`}
    >
      <div ref={rowRef} className="flex gap-2 overflow-x-auto px-4 py-2 scrollbar-hide">
        <button type="button" aria-pressed={selectedCategory === ""} className={pill(selectedCategory === "")} onClick={() => onSelect("", true)}>
          Бүгд <Count n={total} active={selectedCategory === ""} />
        </button>
        {categories.map((c) => (
          <button
            key={c._id}
            type="button"
            aria-pressed={selectedCategory === c._id}
            className={pill(selectedCategory === c._id)}
            onClick={() => onSelect(c._id, true)}
          >
            {c.categoryName} <Count n={c.count} active={selectedCategory === c._id} />
          </button>
        ))}
      </div>
    </nav>
  );
};
