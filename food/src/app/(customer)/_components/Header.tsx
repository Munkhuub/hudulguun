"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, UserRound } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/app/_providers/AuthProvider";
import { Logo } from "@/components/Logo";
import { MESSENGER_URL } from "@/lib/brand";
import { useSiteContent } from "@/components/SiteContentProvider";
import type { SiteContent } from "@/lib/site-content";
import CartDetail from "./CartDetail";
import { UserProfile } from "./UserProfile";

// Absolute anchors so the menu also works from /checkout etc.
const navItems = (nav: SiteContent["nav"]) => [
  { href: "/#story", label: nav.about },
  { href: "/#products", label: nav.shop },
  { href: "/#play-ideas", label: nav.play },
  { href: "/#development", label: nav.development },
  { href: "/#safety", label: nav.safety },
  { href: "/#faq", label: nav.faq },
];

const HomeLogo = () => (
  <Link href="/" className="shrink-0 self-center" aria-label="Hudul Guun — нүүр хуудас">
    <Logo className="h-12 sm:h-[54px] lg:h-[68px]" />
  </Link>
);

export const Header = () => {
  const { user, loading } = useAuth();
  const { nav } = useSiteContent();
  const NAV = navItems(nav);
  const [menuOpen, setMenuOpen] = useState(false);

  // The open menu locks page scrolling, so a section link tapped inside it would not move the page.
  // On the homepage, close the menu first and scroll once the lock is gone.
  const goToSection = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    setMenuOpen(false);
    if (window.location.pathname !== "/") return;
    const id = href.split("#")[1];
    e.preventDefault();
    window.setTimeout(() => {
      window.history.pushState(null, "", "#" + id);
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    }, 350);
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-[#1E2643]/8 bg-white">
        <div className="mx-auto flex relative h-16 max-w-7xl items-center gap-2 px-4 sm:h-[72px] sm:px-6 lg:h-[88px] lg:px-8">
          {/* Mobile menu */}
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <button
                type="button"
                aria-label="Цэс нээх"
                className="-ml-2 flex size-11 items-center justify-center rounded-full hover:bg-[#1E2643]/5 xl:hidden"
              >
                <Menu className="size-[22px]" strokeWidth={1.75} />
              </button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[85%] border-none bg-[#FFFFFF] p-6">
              <SheetTitle className="sr-only">Цэс</SheetTitle>
              <div>
                <HomeLogo />
              </div>
              <nav className="mt-8 flex flex-col" aria-label="Үндсэн цэс">
                {NAV.map((n) => (
                  <Link
                    key={n.href}
                    href={n.href}
                    onClick={(e) => goToSection(e, n.href)}
                    className="font-display border-b border-[#1E2643]/10 py-4 text-xl font-semibold"
                  >
                    {n.label}
                  </Link>
                ))}
                <a
                  href={MESSENGER_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-display border-b border-[#1E2643]/10 py-4 text-xl font-semibold"
                >
                  {nav.contact}
                </a>
              </nav>
              {!loading && !user && (
                <div className="mt-auto flex flex-col gap-3">
                  <Link
                    href="/signin"
                    className="flex h-12 items-center justify-center rounded-full border border-[#1E2643] font-semibold"
                  >
                    Нэвтрэх
                  </Link>
                  <Link
                    href="/signup"
                    className="flex h-12 items-center justify-center rounded-full bg-[#1E2643] font-semibold text-[#FFFFFF]"
                  >
                    Бүртгүүлэх
                  </Link>
                </div>
              )}
            </SheetContent>
          </Sheet>

          <HomeLogo />

          {/* Takes the room between the logo and the icons; long (admin-edited) labels wrap instead of overlapping. */}
          <nav className="hidden min-w-0 flex-1 items-center justify-center gap-6 px-4 xl:flex" aria-label="Үндсэн цэс">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className="font-display text-center text-[15px] leading-tight font-medium text-[#1E2643] decoration-1 underline-offset-8 hover:underline"
              >
                {n.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-1">
            {loading ? (
              <div className="size-10 animate-pulse rounded-full bg-[#1E2643]/8" />
            ) : user ? (
              <>
                {user.role === "admin" && (
                  <Link
                    href="/admin"
                    className="mr-1 hidden h-10 items-center rounded-full border border-[#1E2643]/20 px-4 text-sm font-semibold hover:bg-[#1E2643]/5 sm:flex"
                  >
                    Админ
                  </Link>
                )}
                <UserProfile />
              </>
            ) : (
              <Link
                href="/signin"
                aria-label="Нэвтрэх"
                className="flex size-11 items-center justify-center rounded-full hover:bg-[#1E2643]/5"
              >
                <UserRound className="size-[22px]" strokeWidth={1.75} />
              </Link>
            )}
            <CartDetail />
          </div>
        </div>
      </header>
    </>
  );
};
