import { HomePage } from "./(customer)/_components/HomePage";
import { sanitizeBanners, type Banner } from "@/lib/banner";
import { findMatOffer } from "@/lib/price";
import { serverFetch } from "@/lib/server-api";

export type { CategoryType } from "./(customer)/_components/HomePage";

// Banners are edited in /admin/banners; the page picks up changes within this many seconds.
const BANNER_REVALIDATE_SECONDS = 30;
export const revalidate = 30;

// Server-side so the hero image is in the first HTML (fast LCP, no layout jump).
// Any failure → no banner → the built-in banner is shown instead.
async function getBanner(): Promise<Banner | null> {
  try {
    const res = await serverFetch("banners", { next: { revalidate: BANNER_REVALIDATE_SECONDS } });
    if (!res.ok) return null;
    const data = await res.json();
    return sanitizeBanners(data?.banners)[0] ?? null;
  } catch {
    return null;
  }
}

// Pre-order price shown in the homepage text. Null (no offer, or API down) → no price is shown.
async function getMatOffer() {
  try {
    const res = await serverFetch("food", { next: { revalidate: BANNER_REVALIDATE_SECONDS } });
    if (!res.ok) return null;
    return findMatOffer((await res.json())?.food);
  } catch {
    return null;
  }
}

export default async function Page() {
  const [banner, matOffer] = await Promise.all([getBanner(), getMatOffer()]);
  return <HomePage banner={banner} matOffer={matOffer} />;
}
