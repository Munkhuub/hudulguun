// Shared brand constants for the storefront (links, contact, delivery).

export const FACEBOOK_URL = "https://www.facebook.com/Hudulguunmn";
export const MESSENGER_URL = "https://m.me/Hudulguunmn";
export const INSTAGRAM_URL = "https://www.instagram.com/hudulguun.mn/";

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.hudulguun.com";

export const formatPrice = (n: number) => `${n.toLocaleString("en-US")}₮`;

