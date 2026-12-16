// Raise when public/og.jpg changes: Facebook keeps showing the old picture for the same address.
const BUILT_IN = "/og.jpg";
const BUILT_IN_VERSION = 2;

/** Share preview at the 1200×630 JPEG Facebook expects, whatever shape was uploaded. */
export const ogImageUrl = (src: string) =>
  src.startsWith("https://res.cloudinary.com/")
    ? src.replace("/image/upload/", "/image/upload/c_fill,g_auto,w_1200,h_630,f_jpg,q_auto/")
    : src === BUILT_IN
      ? `${BUILT_IN}?v=${BUILT_IN_VERSION}`
      : src;
