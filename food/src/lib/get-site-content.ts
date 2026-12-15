import { mergeContent, type SiteContent } from "@/lib/site-content";
import { fetchPageData } from "@/lib/server-api";

// Edits in /admin/content reach the site within this many seconds.
export const CONTENT_REVALIDATE_SECONDS = 30;

/** Server side: site texts with the admin's edits (see fetchPageData for what happens on failure). */
export async function getSiteContent(): Promise<SiteContent> {
  const data = await fetchPageData<{ content?: Parameters<typeof mergeContent>[0] }>("content", CONTENT_REVALIDATE_SECONDS);
  return mergeContent(data?.content ?? null);
}
