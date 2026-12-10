import Image, { getImageProps } from "next/image";
import Link from "next/link";
import { BANNER_DESKTOP, BANNER_MOBILE, type Banner, isExternalLink } from "@/lib/banner";

const DEFAULT_ALT = "Мэдрэхүйн матт — Hudul Guun";

/** Art-directed image: mobile crop below 640px, wide image above. */
const BannerPicture = ({ banner }: { banner: Banner }) => {
  const common = { alt: banner.alt || DEFAULT_ALT, sizes: "100vw", quality: 80, priority: true };
  const {
    props: { srcSet: desktopSet, ...rest },
  } = getImageProps({ ...common, src: banner.image, ...BANNER_DESKTOP });
  const mobileSet = banner.mobileImage
    ? getImageProps({ ...common, src: banner.mobileImage, ...BANNER_MOBILE }).props.srcSet
    : desktopSet;

  return (
    <picture>
      <source media="(min-width: 640px)" srcSet={desktopSet} />
      <source media="(max-width: 639px)" srcSet={mobileSet} />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- alt comes from getImageProps */}
      <img {...rest} className="absolute inset-0 h-full w-full object-cover" />
    </picture>
  );
};

/** Admin-uploaded banner: full-bleed image only; the whole banner is the link if one is set. */
const UploadedBanner = ({ banner }: { banner: Banner }) => {
  // Keep the uploaded ratio so nothing in the artwork gets cropped.
  const aspect = banner.mobileImage ? "aspect-[4/5]" : "aspect-[12/5]";
  const body = (
    <div className={`relative w-full overflow-hidden bg-[#F5F0E6] ${aspect} sm:aspect-[12/5]`}>
      <BannerPicture banner={banner} />
    </div>
  );

  const link = banner.link || "";
  if (!link) return body;
  return isExternalLink(link) ? (
    <a href={link} target="_blank" rel="noopener noreferrer" className="block">
      {body}
    </a>
  ) : (
    <Link href={link} className="block">
      {body}
    </Link>
  );
};

/**
 * Shown until an admin uploads a banner: the product photo on its own backdrop colour
 * (#F4F3F1), so it reads as one edge-to-edge banner. Links to the shop.
 */
const DefaultBanner = () => (
  <a href="#products" className="block w-full bg-[#F4F3F1]">
    <div className="relative mx-auto aspect-[25/21] w-full max-w-[640px] sm:aspect-auto sm:h-[clamp(360px,42vw,600px)]">
      <Image src="/images/mat-bright.png" alt={DEFAULT_ALT} fill priority sizes="(min-width: 640px) 640px, 100vw" className="object-contain" />
    </div>
  </a>
);

/** The homepage hero: exactly one image banner (the active one from admin, or the built-in one). */
export const HeroBanner = ({ banner }: { banner: Banner | null }) => (
  <section aria-label="Онцлох" className="w-full">
    {/* The banner has no visible text, so the page heading lives here for SEO / screen readers. */}
    <h1 className="sr-only">Хүүхдийн хөгжлийг дэмжих мэдрэхүйн матт — Hudul Guun</h1>
    {banner ? <UploadedBanner banner={banner} /> : <DefaultBanner />}
  </section>
);
