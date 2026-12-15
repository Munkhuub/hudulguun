import { HomePage } from "./(customer)/_components/HomePage";
import { sanitizeBanners, type Banner } from "@/lib/banner";
import { fetchPageData } from "@/lib/server-api";

export type { CategoryType } from "./(customer)/_components/HomePage";

// Banners are edited in /admin/banners; the page picks up changes within this many seconds.
const BANNER_REVALIDATE_SECONDS = 30;
export const revalidate = 30;

// Server-side so the hero image is in the first HTML (fast LCP, no layout jump).
// No saved banner → the built-in banner is shown instead.
async function getBanner(): Promise<Banner | null> {
  const data = await fetchPageData<{ banners?: Parameters<typeof sanitizeBanners>[0] }>("banners", BANNER_REVALIDATE_SECONDS);
  return sanitizeBanners(data?.banners)[0] ?? null;
}

export default async function Page() {
  const banner = await getBanner();
  return <HomePage banner={banner} />;
}
