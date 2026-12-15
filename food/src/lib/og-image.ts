/** Share preview at the 1200×630 JPEG Facebook expects, whatever shape was uploaded. */
export const ogImageUrl = (src: string) =>
  src.startsWith("https://res.cloudinary.com/")
    ? src.replace("/image/upload/", "/image/upload/c_fill,g_auto,w_1200,h_630,f_jpg,q_auto/")
    : src;
