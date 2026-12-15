"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";
import { useSiteContent } from "@/components/SiteContentProvider";

// Brand logo (transparent background), changed in /admin/content. Set the height with className; the width follows.
export const Logo = ({ white = false, className }: { white?: boolean; className?: string }) => {
  const { images } = useSiteContent();
  return (
  <Image
    src={white ? images.logoWhite : images.logo}
    alt="Hudul Guun — Play based learning tools"
    width={800}
    height={447}
    sizes="200px"
    priority={!white}
    className={cn("w-auto max-w-48 object-contain object-left", className)}
  />
  );
};
