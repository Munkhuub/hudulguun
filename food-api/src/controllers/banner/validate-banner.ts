export type BannerInput = {
  image: string;
  mobileImage: string;
  alt: string;
  link: string;
  isActive: boolean;
};

const isImageUrl = (s: string) => /^https:\/\/\S+$/.test(s);

// Only same-site paths/anchors or http(s) URLs — never javascript: etc.
const isSafeLink = (s: string) => /^(\/(?!\/)|#)\S*$/.test(s) || /^https?:\/\/\S+$/.test(s);

const str = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);

/**
 * Validates a banner body. With `partial`, only the fields present are checked/returned (PATCH).
 * Returns cleaned fields or an error message for a 400 response.
 */
export const validateBanner = (
  body: any,
  partial = false
): { data: Partial<BannerInput> } | { error: string } => {
  if (!body || typeof body !== "object") return { error: "Invalid body" };
  const has = (k: string) => !partial || k in body;
  const data: Partial<BannerInput> = {};

  if (has("image")) {
    const image = str(body.image, 1000).replace(/^http:\/\//, "https://");
    if (!isImageUrl(image)) return { error: "Image URL is required" };
    data.image = image;
  }
  if (has("mobileImage")) {
    const mobileImage = str(body.mobileImage, 1000).replace(/^http:\/\//, "https://");
    if (mobileImage && !isImageUrl(mobileImage)) return { error: "Invalid mobile image URL" };
    data.mobileImage = mobileImage;
  }
  if (has("alt")) data.alt = str(body.alt, 160);
  if (has("link")) {
    const link = str(body.link, 500);
    if (link && !isSafeLink(link)) return { error: "Invalid link" };
    data.link = link;
  }
  if (has("isActive")) {
    if (partial && typeof body.isActive !== "boolean") return { error: "isActive must be boolean" };
    data.isActive = body.isActive === undefined ? true : Boolean(body.isActive);
  }

  if (partial && Object.keys(data).length === 0) return { error: "Nothing to update" };
  return { data };
};
