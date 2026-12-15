// Loading placeholders that mirror the real layout (Categories + Foods + FoodCard),
// so nothing jumps when data arrives.

const pulse = "animate-pulse motion-reduce:animate-none bg-[#1E2643]/8";
const SECTION = "mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-8";

/** Mirrors FoodCard. */
export const ProductCardSkeleton = () => (
  <div className="flex h-full w-full flex-col overflow-hidden rounded-2xl bg-white">
    <div className={`aspect-[4/3] w-full sm:aspect-square ${pulse}`} />
    <div className="flex flex-1 flex-col gap-2 p-5">
      <div className={`h-6 w-3/5 rounded ${pulse}`} />
      <div className={`h-4 w-full rounded ${pulse}`} />
      <div className={`h-4 w-4/5 rounded ${pulse}`} />
      <div className={`mt-1 h-7 w-1/3 rounded ${pulse}`} />
      <div className={`mt-2 h-12 w-full rounded-full ${pulse}`} />
    </div>
  </div>
);

/** Mirrors Foods' grid: 1 column on phones, 2 on tablets, 3 on desktop. */
export const ProductGridSkeleton = () => (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
    <ProductCardSkeleton />
    <div className="hidden sm:block"><ProductCardSkeleton /></div>
    <div className="hidden lg:block"><ProductCardSkeleton /></div>
  </div>
);

/** A whole Foods section. Pass the real name once categories are known. */
export const CategorySkeleton = ({ title }: { title?: string }) => (
  <section className={`${SECTION} pt-10`} aria-busy="true">
    {title ? (
      <h3 className="mb-4 text-base font-medium text-[#1E2643]/70">{title}</h3>
    ) : (
      <div className={`mb-4 h-4 w-24 rounded ${pulse}`} />
    )}
    <ProductGridSkeleton />
  </section>
);

/** Mirrors Categories: heading + subtitle. */
export const CategoriesSkeleton = () => (
  <div className={`${SECTION} flex flex-col items-center pt-20 sm:pt-24`}>
    <div className={`h-10 w-60 rounded ${pulse}`} />
    <div className={`mt-4 h-5 w-80 max-w-full rounded ${pulse}`} />
  </div>
);
