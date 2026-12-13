import Link from "next/link";
import FacebookIcon from "./_assets/FacebookIcon";
import InstagramIcon from "./_assets/InstagramIcon";
import { FACEBOOK_URL, INSTAGRAM_URL, MESSENGER_URL, PHONE } from "@/lib/brand";

const linkCls = "text-sm text-[#FFFFFF]/80 hover:text-[#FFFFFF] sm:text-base";

export const Footer = () => {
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
              Хүүхдийн мэдрэхүй, тэнцвэр, хөдөлгөөнийг тоглоомоор хөгжүүлэх хэрэгслүүд.
            </p>
          </div>

          <nav className="flex flex-col gap-3" aria-label="Дэлгүүр">
            <h2 className="mb-1 text-xs font-bold tracking-[0.18em] text-[#FFFFFF]/50 uppercase">Дэлгүүр</h2>
            <Link href="/#story" className={linkCls}>Бидний тухай</Link>
            <Link href="/#products" className={linkCls}>Бүтээгдэхүүн</Link>
            <Link href="/#play" className={linkCls}>Тоглох арга</Link>
            <Link href="/#safety" className={linkCls}>Аюулгүй байдал</Link>
            <Link href="/#faq" className={linkCls}>Асуулт хариулт</Link>
          </nav>

          <div className="flex flex-col gap-3">
            <h2 className="mb-1 text-xs font-bold tracking-[0.18em] text-[#FFFFFF]/50 uppercase">Холбоо барих</h2>
            <a href={PHONE.href} className={linkCls}>
              Утас: {PHONE.label}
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
            <h2 className="mt-4 mb-1 text-xs font-bold tracking-[0.18em] text-[#FFFFFF]/50 uppercase">Хүргэлт</h2>
            <p className="text-sm text-[#FFFFFF]/80 sm:text-base">Хүргэлт 9,000₮ · Очиж авах: Яармаг, Жуков</p>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="border-t border-[#FFFFFF]/15 py-6 text-sm text-[#FFFFFF]/55">
            © {new Date().getFullYear()} Hudul Guun. Бүх эрх хуулиар хамгаалагдсан.
          </p>
        </div>
      </div>
    </footer>
  );
};
