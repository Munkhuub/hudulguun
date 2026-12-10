// Shared brand constants for the storefront (links, launch prices, variant swatches).

export const FACEBOOK_URL = "https://www.facebook.com/Hudulguunmn";
export const MESSENGER_URL = "https://m.me/Hudulguunmn";

export const PRE_ORDER_PRICE = 89000;
export const REGULAR_PRICE = 99000;

export const formatPrice = (n: number) => `${n.toLocaleString("en-US")}₮`;

/** Swatch dots for known colour variants, keyed by the variant name stored on the product. */
export const VARIANT_SWATCHES: Record<string, string[]> = {
  "Бүдэг өнгө": ["#9FD8F5", "#FFE58A", "#F4A7B9", "#C8E68A", "#C9B3EE", "#8FE0D6"],
  "Тод өнгө": ["#2B6FE0", "#FFC21A", "#E3262B", "#1E9E4A", "#7B3FD0", "#FF7A1A"],
};

/** Accent palette (Stapelstein-inspired section colours). */
export const COLORS = {
  ink: "#282A3C",
  cream: "#FFFDF5",
  sand: "#F5F0E6",
  orange: "#FF693D",
  yellow: "#FFEF5F",
  pink: "#FFD3DC",
  green: "#253230",
  sage: "#DDE8D5",
  sky: "#D6E9F8",
  lilac: "#E6DDF7",
} as const;
