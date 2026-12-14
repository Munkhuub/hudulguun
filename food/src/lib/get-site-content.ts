import { mergeContent, type SiteContent } from "@/lib/site-content";
import { serverFetch } from "@/lib/server-api";

// Edits in /admin/content reach the site within this many seconds.
export const CONTENT_REVALIDATE_SECONDS = 30;

/** Server side: site texts with the admin's edits. Any failure → the built-in texts. */
export async function getSiteContent(): Promise<SiteContent> {
  try {
    const res = await serverFetch("content", { next: { revalidate: CONTENT_REVALIDATE_SECONDS } });
    if (!res.ok) return mergeContent(null);
    return mergeContent((await res.json())?.content);
  } catch {
    return mergeContent(null);
  }
}
