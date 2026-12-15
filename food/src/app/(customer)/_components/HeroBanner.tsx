import Image, { getImageProps } from "next/image";
import Link from "next/link";
import { BANNER_DESKTOP, BANNER_MOBILE, type Banner, isExternalLink } from "@/lib/banner";
import { useSiteContent } from "@/components/SiteContentProvider";

const DEFAULT_ALT = "Тод өнгийн 6 ширхэг мэдрэхүйн матт";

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
    <div className={`relative w-full overflow-hidden bg-[#F6F6F6] ${aspect} sm:aspect-[12/5]`}>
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

const HeroText = () => {
  const { hero } = useSiteContent();
  return (
  <div>
    <h1 className="font-display text-[2rem] leading-[1.15] font-semibold tracking-[-0.01em] text-[#1E2643] sm:text-[2.75rem] lg:text-[3.25rem]">
      {hero.title}
    </h1>
    <p className="mt-4 max-w-xl text-base leading-relaxed text-[#1E2643]/75 sm:mt-5 sm:text-lg">
      {hero.text}
    </p>
    <a
      href="#products"
      className="mt-6 inline-flex h-12 items-center rounded-full bg-[#1E2643] px-7 text-base font-medium text-white transition hover:bg-[#141A30] sm:mt-8"
    >
      {hero.button}
    </a>
    <p className="mt-5 text-sm text-[#1E2643]/70">
      {hero.trust}
    </p>
  </div>
  );
};

/**
 * Shown until an admin uploads a banner: headline next to a photo, which can be changed in /admin/content.
 * The photo is square from md up and slightly wider than tall on phones, cropped around its centre.
 */
const DefaultHero = () => {
  const { hero } = useSiteContent();
  return (
  <div className="bg-[#F4F3F1]">
    <div className="mx-auto grid max-w-7xl items-center gap-6 px-5 py-10 sm:px-6 md:grid-cols-2 md:gap-10 md:py-14 lg:px-8">
      <HeroText />
      <div className="relative mx-auto aspect-[25/21] w-full max-w-[600px] overflow-hidden rounded-2xl md:aspect-square">
        <Image src={hero.image} alt={hero.imageAlt} fill priority sizes="(min-width: 768px) 600px, 100vw" className="object-cover" />
      </div>
    </div>
  </div>
  );
};

/** The homepage hero: the active admin banner with the headline below it, or the built-in hero. */
export const HeroBanner = ({ banner }: { banner: Banner | null }) => (
  <section aria-label="Онцлох" className="w-full">
    {banner ? (
      <>
        <UploadedBanner banner={banner} />
        <div className="mx-auto max-w-7xl px-5 py-10 sm:px-6 lg:px-8">
          <HeroText />
        </div>
      </>
    ) : (
      <DefaultHero />
    )}
  </section>
);
