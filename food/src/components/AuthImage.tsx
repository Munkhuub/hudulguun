"use client";

import Image from "next/image";
import { useSiteContent } from "@/components/SiteContentProvider";

/** Decorative photo beside the sign-in and sign-up forms, changed in /admin/content. Fills its (relative) parent. */
export const AuthImage = () => {
  const { images } = useSiteContent();
  return <Image src={images.auth} alt="" fill sizes="50vw" className="object-contain" />;
};
