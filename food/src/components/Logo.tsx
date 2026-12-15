import Image from "next/image";
import { cn } from "@/lib/utils";

// Brand logo (transparent background). Set the height with className; the width follows.
export const Logo = ({ white = false, className }: { white?: boolean; className?: string }) => (
  <Image
    src={white ? "/images/logo-white.png" : "/images/logo.png"}
    alt="Hudul Guun — Play based learning tools"
    width={800}
    height={447}
    sizes="200px"
    priority={!white}
    className={cn("w-auto", className)}
  />
);
