import { SITE_URL } from "@/lib/brand";

/**
 * Server-side only — never import this from "use client" files.
 * Calls from the `web` service to the `api` service.
 *
 * On Vercel, API_INTERNAL_URL is injected by the binding in the root vercel.json
 * (internal URL of the `api` service). It resolves at runtime in server functions only —
 * not during `next build` and not in middleware. Locally it falls back to API_PROXY_URL.
 *
 * Browser code keeps using `@/axios` (same-origin "/api").
 */
export const serverApiUrl = (path: string) => {
  const base = process.env.API_INTERNAL_URL || process.env.API_PROXY_URL;
  if (!base) throw new Error("API_INTERNAL_URL is not available (server functions only)");
  return new URL(`api/${path.replace(/^\/+/, "")}`, base.endsWith("/") ? base : `${base}/`);
};

const isBuild = process.env.NEXT_PHASE === "phase-production-build";

/**
 * JSON that is baked into the static pages (site texts, banners), refreshed every `revalidate` seconds.
 *
 * - `next build` on Vercel: the api service is not reachable yet, so read the public site. Otherwise the
 *   first visitors after every deploy would see the built-in texts instead of the admin's.
 * - Running site: a failure throws, so Next.js keeps serving the last good page.
 * - Build or local dev without an API: null, and the caller uses its built-in content.
 */
export async function fetchPageData<T>(path: string, revalidate: number): Promise<T | null> {
  try {
    let url: URL;
    if (isBuild && !process.env.API_PROXY_URL) {
      url = new URL(`/api/${path}`, SITE_URL);
      // Vercel keeps the fetch cache between builds; a new address per build gets today's content.
      url.searchParams.set("build", process.env.VERCEL_DEPLOYMENT_ID || String(Date.now()));
    } else {
      url = serverApiUrl(path);
    }
    const res = await fetch(url, { next: { revalidate }, signal: AbortSignal.timeout(15_000) });
    if (!res.ok) throw new Error(`GET ${url.pathname} → ${res.status}`);
    return (await res.json()) as T;
  } catch (error) {
    if (!isBuild && process.env.NODE_ENV === "production") throw error;
    console.warn(`Built-in content used for "${path}":`, error instanceof Error ? error.message : error);
    return null;
  }
}
