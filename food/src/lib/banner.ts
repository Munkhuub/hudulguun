export type Banner = {
  _id: string;
  image: string;
  mobileImage?: string;
  alt?: string;
  link?: string;
  isActive: boolean;
};

/** Recommended upload sizes (shown in admin, and the hero's aspect ratios). */
export const BANNER_DESKTOP = { width: 1920, height: 800 };
export const BANNER_MOBILE = { width: 1080, height: 1350 };

/** Drops malformed entries so one bad document can't break the homepage. */
export const sanitizeBanners = (raw: unknown): Banner[] =>
  Array.isArray(raw)
    ? raw.filter(
        (b): b is Banner =>
          !!b && typeof b === "object" && typeof b._id === "string" && typeof b.image === "string" && /^https:\/\//.test(b.image)
      )
    : [];

export const isExternalLink = (link: string) => /^https?:\/\//.test(link);
