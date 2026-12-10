import { CategoryType } from "@/app/page";

type CategoryProps = {
  category: CategoryType[];
  setSelectedCategory: React.Dispatch<React.SetStateAction<string>>;
  selectedCategory: string;
  handleAllDishesClick: () => void;
};

const pill = (active: boolean) =>
  `h-10 shrink-0 rounded-full px-5 text-sm font-semibold whitespace-nowrap transition-colors ${
    active
      ? "bg-[#282A3C] text-[#FFFDF5]"
      : "border border-[#282A3C]/20 text-[#282A3C] hover:bg-[#282A3C]/5"
  }`;

export const Categories = ({
  category,
  selectedCategory,
  setSelectedCategory,
  handleAllDishesClick,
}: CategoryProps) => {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 pt-16 sm:px-6 sm:pt-24 lg:px-8">
      <p className="text-xs font-bold tracking-[0.18em] text-[#C2410C] uppercase">Дэлгүүр</p>
      <h2 className="font-display mt-3 text-3xl leading-tight font-semibold tracking-[-0.01em] sm:text-[2.6rem]">
        Тоглож хөгжих хэрэгслүүд
      </h2>
      <p className="mt-3 text-base text-[#282A3C]/70 sm:text-lg">
        Урьдчилсан захиалгын үнээр одоо захиалаарай.
      </p>

      {/* A filter with a single category is noise — only show it when there's a choice. */}
      {category.length > 1 && (
        <div className="-mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-1 scrollbar-hide sm:mx-0 sm:px-0">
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
