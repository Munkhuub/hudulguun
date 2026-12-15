"use client";

import Link from "next/link";
import FacebookIcon from "./_assets/FacebookIcon";
import InstagramIcon from "./_assets/InstagramIcon";
import { FACEBOOK_URL, INSTAGRAM_URL, MESSENGER_URL } from "@/lib/brand";
import { useSiteContent } from "@/components/SiteContentProvider";
import { phoneHref } from "@/lib/site-content";

const linkCls = "text-sm text-[#FFFFFF]/80 hover:text-[#FFFFFF] sm:text-base";

export const Footer = () => {
  const { footer, nav } = useSiteContent();
  return (
    <footer className="w-full">
      <div className="bg-[#1E2643] text-[#FFFFFF]">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-14 sm:px-6 sm:py-20 md:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
          <div>
            <div className="font-logo text-xl leading-[1.15] font-semibold tracking-[0.3em]">
              HUDUL
              <br />
              GUUN
            </div>
            <p className="mt-2 text-xs text-[#FFFFFF]/60">Play based learning tools</p>
            <p className="mt-5 max-w-xs text-sm text-[#FFFFFF]/75 sm:text-base">
              {footer.tagline}
            </p>
          </div>

          <nav className="flex flex-col gap-3" aria-label={footer.menuTitle}>
            <h2 className="mb-1 text-xs font-bold tracking-[0.18em] text-[#FFFFFF]/50 uppercase">{footer.menuTitle}</h2>
            <Link href="/#story" className={linkCls}>{nav.about}</Link>
            <Link href="/#products" className={linkCls}>{nav.products}</Link>
            <Link href="/#play-ideas" className={linkCls}>{nav.play}</Link>
            <Link href="/#development" className={linkCls}>{nav.development}</Link>
            <Link href="/#safety" className={linkCls}>{nav.safety}</Link>
            <Link href="/#faq" className={linkCls}>{nav.faq}</Link>
          </nav>

          <div className="flex flex-col gap-3">
            <h2 className="mb-1 text-xs font-bold tracking-[0.18em] text-[#FFFFFF]/50 uppercase">{footer.contactTitle}</h2>
            <a href={phoneHref(footer.phone)} className={linkCls}>
              Утас: {footer.phone}
            </a>
            <a href={MESSENGER_URL} target="_blank" rel="noopener noreferrer" className={linkCls}>
              Messenger
            </a>
            <a
              href={FACEBOOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook хуудас"
              className={`${linkCls} flex items-center gap-2`}
            >
              <FacebookIcon />
              Facebook
            </a>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram хуудас"
              className={`${linkCls} flex items-center gap-2`}
            >
              <InstagramIcon />
              Instagram
            </a>
            <h2 className="mt-4 mb-1 text-xs font-bold tracking-[0.18em] text-[#FFFFFF]/50 uppercase">{footer.deliveryTitle}</h2>
            <p className="text-sm text-[#FFFFFF]/80 sm:text-base">{footer.delivery}</p>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="border-t border-[#FFFFFF]/15 py-6 text-sm text-[#FFFFFF]/55">
            © {new Date().getFullYear()} {footer.copyright}
          </p>
        </div>
      </div>
    </footer>
  );
};
