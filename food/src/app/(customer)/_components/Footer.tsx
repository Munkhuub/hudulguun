import Link from "next/link";
import FacebookIcon from "./_assets/FacebookIcon";
import { FACEBOOK_URL, MESSENGER_URL } from "@/lib/brand";

const TICKER = [
  "Тоглож хөгжье",
  "Мэдрэхүй · Тэнцвэр · Хөдөлгөөн",
  "Play based learning tools",
  "Урьдчилсан захиалга эхэллээ",
];

const linkCls = "text-sm text-[#FFFDF5]/80 hover:text-[#FFFDF5] sm:text-base";

export const Footer = () => {
  return (
    <footer className="w-full">
      {/* Ticker: two identical halves, CSS slides by -50% for a seamless loop */}
      <div className="overflow-hidden bg-[#FFEF5F] py-4 text-[#282A3C]" aria-hidden>
        <div className="animate-marquee flex w-max">
          {[0, 1].map((half) => (
            <div key={half} className="flex shrink-0">
              {TICKER.map((t) => (
                <span key={t} className="font-display mr-10 text-lg font-semibold whitespace-nowrap sm:text-2xl">
                  {t} <span className="ml-10">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="bg-[#282A3C] text-[#FFFDF5]">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-14 sm:px-6 sm:py-20 md:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
          <div>
            <div className="font-logo text-xl leading-[1.15] font-semibold tracking-[0.3em]">
              HUDUL
              <br />
              GUUN
            </div>
            <p className="mt-2 text-xs text-[#FFFDF5]/60">Play based learning tools</p>
            <p className="mt-5 max-w-xs text-sm text-[#FFFDF5]/75 sm:text-base">
              Хүүхдийн мэдрэхүй, тэнцвэр, хөдөлгөөнийг тоглоомоор хөгжүүлэх хэрэгслүүд.
            </p>
          </div>

          <nav className="flex flex-col gap-3" aria-label="Дэлгүүр">
            <h2 className="mb-1 text-xs font-bold tracking-[0.18em] text-[#FFFDF5]/50 uppercase">Дэлгүүр</h2>
            <Link href="/#products" className={linkCls}>Бүтээгдэхүүн</Link>
            <Link href="/#play" className={linkCls}>Тоглох арга</Link>
            <Link href="/#safety" className={linkCls}>Аюулгүй байдал</Link>
            <Link href="/#faq" className={linkCls}>Асуулт хариулт</Link>
          </nav>

          <div className="flex flex-col gap-3">
            <h2 className="mb-1 text-xs font-bold tracking-[0.18em] text-[#FFFDF5]/50 uppercase">Холбоо барих</h2>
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
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="border-t border-[#FFFDF5]/15 py-6 text-sm text-[#FFFDF5]/55">
            © {new Date().getFullYear()} Hudul Guun. Бүх эрх хуулиар хамгаалагдсан.
          </p>
        </div>
      </div>
    </footer>
  );
};
