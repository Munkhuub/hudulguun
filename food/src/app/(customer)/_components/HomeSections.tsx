import Image from "next/image";
import { Check, Footprints, Plus, Puzzle, ShieldCheck, Sparkles } from "lucide-react";
import { FACEBOOK_URL, MESSENGER_URL, PRE_ORDER_PRICE, REGULAR_PRICE, formatPrice } from "@/lib/brand";

const container = "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8";
const eyebrow = "text-xs font-bold tracking-[0.18em] uppercase";
const h2 = "font-display text-3xl leading-tight font-semibold tracking-[-0.01em] sm:text-[2.6rem]";

/* ── Benefits strip ─────────────────────────────────────────── */

const BENEFITS = [
  { icon: ShieldCheck, title: "TPE материал", text: "EN71 стандарттай" },
  { icon: Footprints, title: "Хальтирдаггүй", text: "Гэрийн шалан дээр тогтвортой" },
  { icon: Puzzle, title: "Хөнгөн, эвлүүлдэг", text: "6 ширхэг нэг багц" },
  { icon: Sparkles, title: "Цэвэрлэхэд амар", text: "Өдөр бүр хэрэглэхэд тохиромжтой" },
];

export const BenefitStrip = () => (
  <section aria-label="Давуу талууд" className="border-y border-[#282A3C]/10 bg-[#F5F0E6]">
    <ul className={`${container} grid grid-cols-2 gap-x-4 gap-y-6 py-7 lg:grid-cols-4`}>
      {BENEFITS.map(({ icon: Icon, title, text }) => (
        <li key={title} className="flex items-center gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#FFFDF5]">
            <Icon className="size-5" strokeWidth={1.75} aria-hidden />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-bold sm:text-base">{title}</span>
            <span className="block text-xs text-[#282A3C]/65 sm:text-sm">{text}</span>
          </span>
        </li>
      ))}
    </ul>
  </section>
);

/* ── Editorial: alternating image / text blocks ─────────────── */

type StoryProps = {
  eyebrowText: string;
  title: string;
  image: string;
  imageAlt: string;
  imageBg: string;
  reverse?: boolean;
  children: React.ReactNode;
};

const StoryBlock = ({ eyebrowText, title, image, imageAlt, imageBg, reverse, children }: StoryProps) => (
  <div className="grid items-center gap-8 md:grid-cols-2 md:gap-14 lg:gap-20">
    <div
      className={`relative aspect-square overflow-hidden rounded-[1.75rem] ${reverse ? "md:order-2" : ""}`}
      style={{ backgroundColor: imageBg }}
    >
      <Image
        src={image}
        alt={imageAlt}
        fill
        sizes="(min-width: 768px) 50vw, 100vw"
        className="object-cover"
      />
    </div>
    <div>
      <p className={`${eyebrow} text-[#C2410C]`}>{eyebrowText}</p>
      <h2 className={`${h2} mt-3`}>{title}</h2>
      <div className="mt-6 text-base text-[#282A3C]/80 sm:text-lg">{children}</div>
    </div>
  </div>
);

const CheckList = ({ items }: { items: string[] }) => (
  <ul className="flex flex-col gap-3">
    {items.map((t) => (
      <li key={t} className="flex gap-3">
        <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-[#282A3C] text-[#FFFDF5]">
          <Check className="size-3.5" strokeWidth={3} aria-hidden />
        </span>
        <span>{t}</span>
      </li>
    ))}
  </ul>
);

export const Story = () => (
  <section className={`${container} flex flex-col gap-20 py-20 sm:gap-28 sm:py-28`}>
    <StoryBlock
      eyebrowText="Яагаад мэдрэхүйн матт гэж?"
      title="Хүүхэд хөлөөрөө мэдэрч сурна"
      image="/images/mat-pastel.png"
      imageAlt="Бүдэг өнгийн мэдрэхүйн матт"
      imageBg="#D6E9F8"
    >
      <p className="mb-6">
        Хүүхдийн мэдрэхүй, тэнцвэр, хөдөлгөөнийг зэрэг хөгжүүлэх тоглоомон орчин юм!
      </p>
      <CheckList
        items={[
          "Зөөлөн, хатууг ялгаж сурна",
          "Овгор, товгорыг мэдэрнэ",
          "Биеийн байрлалаа хянаж сурна",
          "Тэнцвэрээ ажиллуулна",
        ]}
      />
      <p className="font-display mt-7 rounded-2xl bg-[#FFEF5F] px-5 py-4 text-base font-semibold text-[#282A3C]">
        Мэдрэхүй + булчин + хөдөлгөөний хөгжил = нэг дор!
      </p>
    </StoryBlock>

    <StoryBlock
      eyebrowText="6 ширхэг нэг багц"
      title="6 төрлийн өөр бүтэцтэй гадаргуу"
      image="/images/mat-bright.png"
      imageAlt="Тод өнгийн мэдрэхүйн матт"
      imageBg="#DDE8D5"
      reverse
    >
      <p className="mb-6">Нэг хэсгээс нөгөөд гишгэх бүрт хүүхэд:</p>
      <CheckList items={["Алхалтаа хянана", "Тэнцвэрээ барина", "Бүх биеэ зэрэг ажиллуулна"]} />
      <a
        href="#products"
        className="mt-8 inline-flex items-center gap-2 font-semibold text-[#282A3C] underline decoration-2 underline-offset-[6px] hover:decoration-[#FF693D]"
      >
        Өнгөө сонгох →
      </a>
    </StoryBlock>
  </section>
);

/* ── How to use: chip list on a coloured band ───────────────── */

const USES = [
  "Өглөө хөл нүцгэн алхуулах",
  "Тоглоомын зам болгох",
  "“Өнгөн дээр үсэр” тоглоом",
  "Баруун/зүүн, удаан/хурдан алхуулах",
  "Нүдээ аниад мэдрэх тоглоом",
  "Гадаах мэдрэх орчныг гэртээ бүрдүүлэх",
];

export const HowToUse = () => (
  <section className="bg-[#FFEF5F]">
    <div className={`${container} py-16 sm:py-20`}>
      <h2 className={h2}>Яаж ашиглах вэ?</h2>
      <ul className="mt-8 flex flex-wrap gap-3">
        {USES.map((u) => (
          <li
            key={u}
            className="rounded-full bg-[#FFFDF5] px-5 py-3 text-sm font-semibold shadow-[0_1px_0_rgba(40,42,60,0.08)] sm:text-base"
          >
            {u}
          </li>
        ))}
      </ul>
    </div>
  </section>
);

/* ── 7 ways to play: tile grid ──────────────────────────────── */

const WAYS = [
  { title: "Нэг хөл дээр үсрэх", text: "Тэнцвэр, гуяны булчин", bg: "#FFD3DC", emoji: "🦩" },
  { title: "Хавсралттай үсрэлт", text: "Бүх биеийн булчинг идэвхжүүлнэ", bg: "#D6E9F8", emoji: "🐸" },
  { title: "Хажуу тийшээ эргэх", text: "Хэвлий, нурууны булчин, тэнцвэр", bg: "#DDE8D5", emoji: "🌀" },
  { title: "Эвлүүлж тоглох", text: "Гар хурууны нарийн булчин, анхаарал төвлөрөлт", bg: "#FFF4B8", emoji: "🧩" },
  { title: "Аав, ээжтэйгээ хамт", text: "Харилцаа, ээлжлэх, дараалал, дуурайх чадвар", bg: "#E6DDF7", emoji: "👨‍👩‍👧" },
  { title: "Олон янзаар үсрэх", text: "Хүч, хурд, мэдрэхүй", bg: "#FFDCCB", emoji: "🐰" },
  { title: "Нүдээ боож таах", text: "Төсөөлөл, эргэцүүлэл, хурууны мэдрэхүй", bg: "#CDEFEA", emoji: "🙈" },
];

export const PlayWays = () => (
  <section id="play" className={`${container} scroll-mt-24 py-20 sm:py-28`}>
    <div className="max-w-2xl">
      <p className={`${eyebrow} text-[#C2410C]`}>Тоглох санаа</p>
      <h2 className={`${h2} mt-3`}>7 хөгжилтэй арга</h2>
      <p className="mt-4 text-base text-[#282A3C]/75 sm:text-lg">
        Нэг матт — олон тоглоом. Хүүхэд тань тоглож байхдаа хөгжинө.
      </p>
    </div>

    <ol className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {WAYS.map((w, i) => (
        <li
          key={w.title}
          className="flex aspect-square flex-col rounded-[1.5rem] p-4 transition-transform duration-300 hover:-translate-y-1 sm:p-6"
          style={{ backgroundColor: w.bg }}
        >
          <div className="flex items-start justify-between">
            <span className="font-display text-sm font-semibold text-[#282A3C]/60">0{i + 1}</span>
            <span className="text-3xl sm:text-5xl" aria-hidden>
              {w.emoji}
            </span>
          </div>
          <h3 className="font-display mt-auto text-base leading-snug font-semibold sm:text-xl">{w.title}</h3>
          <p className="mt-1 text-xs leading-snug text-[#282A3C]/75 sm:text-sm">{w.text}</p>
        </li>
      ))}
      <li className="flex aspect-square flex-col justify-between rounded-[1.5rem] bg-[#282A3C] p-4 text-[#FFFDF5] sm:p-6">
        <p className="font-display text-base leading-snug font-semibold sm:text-xl">
          Өнөөдөр тоглож эхэлье
        </p>
        <div>
          <p className="font-display text-2xl font-semibold sm:text-3xl">{formatPrice(PRE_ORDER_PRICE)}</p>
          <p className="text-xs text-[#FFFDF5]/60 line-through sm:text-sm">{formatPrice(REGULAR_PRICE)}</p>
          <a
            href="#products"
            className="mt-3 inline-flex h-10 items-center rounded-full bg-[#FF693D] px-4 text-sm font-bold text-[#282A3C] sm:h-11 sm:px-5"
          >
            Захиалах
          </a>
        </div>
      </li>
    </ol>
  </section>
);

/* ── Safety / materials: dark block with seal badges ────────── */

const SEALS = [
  { big: "TPE", small: "Материал" },
  { big: "EN71", small: "Стандарт" },
  { big: "6×", small: "Гадаргуу" },
];

export const Safety = () => (
  <section id="safety" className="scroll-mt-24 bg-[#253230] text-[#FFFDF5]">
    <div className={`${container} grid gap-12 py-20 sm:py-24 md:grid-cols-2 md:items-center`}>
      <div>
        <p className={`${eyebrow} text-[#FFEF5F]`}>Аюулгүй & практик</p>
        <h2 className={`${h2} mt-3`}>Хүүхдэд аюулгүй, эцэг эхэд амар</h2>
        <ul className="mt-8 flex flex-col gap-4 text-base sm:text-lg">
          {[
            "TPE материал (EN71 стандарттай)",
            "Хальтирдаггүй",
            "Хөнгөн, эвлүүлдэг",
            "Цэвэрлэхэд амар",
          ].map((t) => (
            <li key={t} className="flex gap-3">
              <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-[#FFEF5F] text-[#253230]">
                <Check className="size-3.5" strokeWidth={3} aria-hidden />
              </span>
              {t}
            </li>
          ))}
        </ul>
      </div>
      <ul className="flex justify-center gap-3 sm:gap-6 md:justify-end">
        {SEALS.map((s) => (
          <li
            key={s.big}
            className="flex size-24 flex-col items-center justify-center rounded-full border-2 border-dashed border-[#FFFDF5]/40 text-center sm:size-36"
          >
            <span className="font-display text-xl font-semibold sm:text-3xl">{s.big}</span>
            <span className="mt-1 text-xs tracking-wider text-[#FFFDF5]/70 uppercase">{s.small}</span>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

/* ── FAQ ────────────────────────────────────────────────────── */

const FAQ = [
  {
    q: "Багцад юу багтсан бэ?",
    a: "6 өөр төрлийн гадаргуутай, 6 ширхэг матт нэг багцад багтана.",
  },
  {
    q: "Ямар өнгөтэй вэ?",
    a: "Бүдэг өнгө (цайвар цэнхэр, шар, ягаан, цайвар ногоон, цайвар нил ягаан, оюу) болон Тод өнгө (цэнхэр, шар, улаан, ногоон, нил ягаан, улбар шар) гэсэн 2 сонголттой.",
  },
  {
    q: "Ямар материалаар хийсэн бэ?",
    a: "EN71 стандарттай TPE материалаар хийсэн. Хальтирдаггүй, хөнгөн, цэвэрлэхэд амар.",
  },
  {
    q: "Урьдчилсан захиалгын үнэ хэд вэ?",
    a: `Урьдчилсан захиалгын үнэ ${formatPrice(PRE_ORDER_PRICE)} (үндсэн үнэ ${formatPrice(REGULAR_PRICE)}). Хямдралтай захиалгын тоо хязгаартай.`,
  },
  {
    q: "Төлбөрөө хэрхэн төлөх вэ?",
    a: "Захиалга өгсний дараа дансаар шилжүүлнэ. Гүйлгээний утга дээр захиалгын дугаараа бичнэ үү.",
  },
  {
    q: "Хүргэлт хийдэг үү?",
    a: "Улаанбаатар хотод хүргэж өгнө. Орон нутагт унаа, автобусаар илгээнэ.",
  },
  {
    q: "Бүртгүүлэхгүйгээр захиалж болох уу?",
    a: "Болно. Нэр, утас, хаягаа оруулаад шууд захиална.",
  },
];

export const Faq = () => (
  <section id="faq" className={`${container} scroll-mt-24 grid gap-10 py-20 sm:py-28 lg:grid-cols-[1fr_1.6fr]`}>
    <div>
      <h2 className={h2}>Түгээмэл асуулт</h2>
      <p className="mt-4 text-base text-[#282A3C]/75 sm:text-lg">
        Хариултаа олсонгүй юу?{" "}
        <a href={MESSENGER_URL} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-4">
          Messenger-ээр бичээрэй
        </a>
        .
      </p>
    </div>
    <div className="border-t border-[#282A3C]/15">
      {FAQ.map((f) => (
        <details key={f.q} className="group border-b border-[#282A3C]/15">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-base font-semibold sm:text-lg [&::-webkit-details-marker]:hidden">
            {f.q}
            <Plus
              className="size-5 shrink-0 transition-transform duration-200 group-open:rotate-45"
              aria-hidden
            />
          </summary>
          <p className="pb-6 text-base text-[#282A3C]/75">{f.a}</p>
        </details>
      ))}
    </div>
  </section>
);

/* ── Contact band ───────────────────────────────────────────── */

export const ContactBand = () => (
  <section className={`${container} pb-20`}>
    <div className="flex flex-col items-start gap-6 rounded-[2rem] bg-[#FF693D] px-6 py-10 text-[#282A3C] sm:px-12 sm:py-14 md:flex-row md:items-center md:justify-between">
      <div>
        <h2 className="font-display text-2xl font-semibold sm:text-4xl">Асуух зүйл байна уу?</h2>
        <p className="mt-2 text-base sm:text-lg">Facebook хуудсаар маань бидэнтэй холбогдоорой.</p>
      </div>
      <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
        <a
          href={MESSENGER_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-[52px] items-center justify-center rounded-full bg-[#282A3C] px-7 font-semibold text-[#FFFDF5] hover:bg-[#1c1d2b]"
        >
          Messenger-ээр холбогдох
        </a>
        <a
          href={FACEBOOK_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-[52px] items-center justify-center rounded-full border-[1.5px] border-[#282A3C] px-7 font-semibold hover:bg-[#282A3C] hover:text-[#FFFDF5]"
        >
          Facebook хуудас
        </a>
      </div>
    </div>
  </section>
);
