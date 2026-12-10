// Loading placeholders that mirror the real layout (Categories + Foods + FoodCard),
// so nothing jumps when data arrives.

const pulse = "animate-pulse motion-reduce:animate-none bg-[#282A3C]/8";
const SECTION = "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8";

/** Mirrors FoodCard. */
export const ProductCardSkeleton = () => (
  <div className="flex h-full w-full flex-col">
    <div className={`aspect-square w-full rounded-[1.5rem] ${pulse}`} />
    <div className="flex flex-1 flex-col gap-2 pt-4">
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
  <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
    <ProductCardSkeleton />
    <div className="hidden sm:block"><ProductCardSkeleton /></div>
    <div className="hidden lg:block"><ProductCardSkeleton /></div>
  </div>
);

/** A whole Foods section. Pass the real name once categories are known. */
export const CategorySkeleton = ({ title }: { title?: string }) => (
  <section className={`${SECTION} pt-8 pb-12 sm:pb-16`} aria-busy="true">
    {title ? (
      <h3 className="mb-5 text-xs font-bold tracking-[0.18em] text-[#282A3C]/60 uppercase">{title}</h3>
    ) : (
      <div className={`mb-4 h-4 w-24 rounded ${pulse}`} />
    )}
    <ProductGridSkeleton />
  </section>
);

/** Mirrors Categories: heading + subtitle. */
export const CategoriesSkeleton = () => (
  <div className={`${SECTION} pt-16 sm:pt-24`}>
    <div className={`h-3 w-16 rounded ${pulse}`} />
    <div className={`mt-3 h-10 w-72 rounded ${pulse}`} />
    <div className={`mt-3 h-5 w-64 rounded ${pulse}`} />
  </div>
);
