import { CategoryType } from "@/app/page";
import { useSiteContent } from "@/components/SiteContentProvider";

type CategoryProps = {
  category: CategoryType[];
  setSelectedCategory: React.Dispatch<React.SetStateAction<string>>;
  selectedCategory: string;
  handleAllDishesClick: () => void;
};

const pill = (active: boolean) =>
  `h-10 shrink-0 rounded-full px-5 text-sm font-medium whitespace-nowrap transition-colors ${
    active ? "bg-[#1E2643] text-white" : "bg-white text-[#1E2643] hover:bg-[#1E2643]/5"
  }`;

export const Categories = ({
  category,
  selectedCategory,
  setSelectedCategory,
  handleAllDishesClick,
}: CategoryProps) => {
  const { products } = useSiteContent();
  return (
    <div className="mx-auto w-full max-w-7xl px-5 pt-20 sm:px-6 sm:pt-24 lg:px-8">
      <h2 className="font-display text-center text-[2rem] leading-tight font-medium tracking-[-0.01em] sm:text-[2.75rem]">
        {products.title}
      </h2>
      <p className="mx-auto mt-4 max-w-2xl text-center text-base text-[#1E2643]/70 sm:text-lg">
        {products.lead}
      </p>

      {/* A filter with a single category is noise — only show it when there's a choice. */}
      {category.length > 1 && (
        <div className="-mx-5 mt-8 flex gap-2 overflow-x-auto px-5 pb-1 scrollbar-hide sm:mx-0 sm:justify-center sm:px-0">
          <button
            className={pill(selectedCategory === "")}
            onClick={handleAllDishesClick}
          >
            Бүгд
          </button>
          {category.map((c) => (
            <button
              key={c._id}
              className={pill(selectedCategory === c._id)}
              onClick={() => setSelectedCategory(c._id)}
            >
              {c.categoryName}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
