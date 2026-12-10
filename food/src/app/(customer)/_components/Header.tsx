"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, UserRound } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/app/_providers/AuthProvider";
import { MESSENGER_URL } from "@/lib/brand";
import CartDetail from "./CartDetail";
import { UserProfile } from "./UserProfile";

const ANNOUNCEMENTS = [
  "🔥 Урьдчилсан захиалга эхэллээ — 89,000₮",
  "Улаанбаатар хүргэлт · Орон нутагт унаагаар",
  "TPE материал · EN71 стандарт",
];

// Absolute anchors so the menu also works from /checkout etc.
const NAV = [
  { href: "/#products", label: "Дэлгүүр" },
  { href: "/#play", label: "Тоглох арга" },
  { href: "/#safety", label: "Аюулгүй байдал" },
  { href: "/#faq", label: "Асуулт хариулт" },
];

const AnnouncementBar = () => {
  const [i, setI] = useState(0);

  // Mobile shows one message at a time; desktop shows all three.
  useEffect(() => {
    const id = setInterval(() => setI((n) => (n + 1) % ANNOUNCEMENTS.length), 4000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="bg-[#FF693D] text-[#1E2643]">
      <div className="mx-auto flex h-10 max-w-6xl items-center justify-center px-4 text-[13px] font-semibold sm:text-sm lg:justify-around lg:px-8">
        <p className="truncate lg:hidden" aria-live="polite">
          {ANNOUNCEMENTS[i]}
        </p>
        {ANNOUNCEMENTS.map((a) => (
          <p key={a} className="hidden lg:block">
            {a}
          </p>
        ))}
      </div>
    </div>
  );
};

const Logo = () => (
  <Link href="/" className="shrink-0 text-[#1E2643]" aria-label="Hudul Guun — нүүр хуудас">
    <span className="font-logo block text-[15px] leading-[1.1] font-semibold tracking-[0.3em] sm:text-base">
      HUDUL
      <br />
      GUUN
    </span>
  </Link>
);

export const Header = () => {
  const { user, loading } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <AnnouncementBar />
      <header className="sticky top-0 z-40 w-full border-b border-[#1E2643]/8 bg-white">
        <div className="mx-auto flex relative h-16 max-w-7xl items-center gap-2 px-4 sm:h-[72px] sm:px-6 lg:h-[88px] lg:px-8">
          {/* Mobile menu */}
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <button
                type="button"
                aria-label="Цэс нээх"
                className="-ml-2 flex size-11 items-center justify-center rounded-full hover:bg-[#1E2643]/5 lg:hidden"
              >
                <Menu className="size-[22px]" strokeWidth={1.75} />
              </button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[85%] border-none bg-[#FFFFFF] p-6">
              <SheetTitle className="sr-only">Цэс</SheetTitle>
              <Logo />
              <nav className="mt-8 flex flex-col" aria-label="Үндсэн цэс">
                {NAV.map((n) => (
                  <Link
                    key={n.href}
                    href={n.href}
                    onClick={() => setMenuOpen(false)}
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
                  Холбоо барих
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

          <Logo />

          <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-9 lg:flex" aria-label="Үндсэн цэс">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className="font-display text-base font-medium text-[#1E2643] decoration-1 underline-offset-8 hover:underline"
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
