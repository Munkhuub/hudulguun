import Image from "next/image";
import { Check, Footprints, Plus, Puzzle, ShieldCheck, Sparkles } from "lucide-react";
import { MESSENGER_URL, formatPrice } from "@/lib/brand";
import type { HomePrice } from "@/lib/price";

// Clean, Stapelstein-like rhythm: white / light-grey sections, centred medium-weight headings.
export const container = "mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-8";
export const sectionTitle =
  "font-display text-center text-[2rem] leading-tight font-medium tracking-[-0.01em] text-[#1E2643] sm:text-[2.75rem]";
const sectionLead = "mx-auto mt-4 max-w-2xl text-center text-base text-[#1E2643]/70 sm:text-lg";

/* ── Editorial: alternating image / text ────────────────────── */

type StoryProps = {
  title: string;
  image: string;
  imageAlt: string;
  reverse?: boolean;
  children: React.ReactNode;
};

const StoryBlock = ({ title, image, imageAlt, reverse, children }: StoryProps) => (
  <div className="grid items-center gap-10 md:grid-cols-2 md:gap-16 lg:gap-24">
    <div className={`relative aspect-square overflow-hidden rounded-2xl bg-[#F4F3F1] ${reverse ? "md:order-2" : ""}`}>
      <Image src={image} alt={imageAlt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
    </div>
    <div className="max-w-lg">
      <h2 className="font-display text-[1.75rem] leading-tight font-medium tracking-[-0.01em] sm:text-[2.25rem]">{title}</h2>
      <div className="mt-5 text-base leading-relaxed text-[#1E2643]/75 sm:text-lg">{children}</div>
    </div>
  </div>
);

const CheckList = ({ items }: { items: string[] }) => (
  <ul className="mt-6 flex flex-col gap-3">
    {items.map((t) => (
      <li key={t} className="flex items-start gap-3 text-[#1E2643]">
        <Check className="mt-1 size-4 shrink-0" strokeWidth={2.5} aria-hidden />
        <span>{t}</span>
      </li>
    ))}
  </ul>
);

export const Story = () => (
  <section className="bg-white">
    <div className={`${container} flex flex-col gap-20 py-20 sm:gap-28 sm:py-28`}>
      <StoryBlock title="Хүүхэд хөлөөрөө мэдэрч сурна" image="/images/mat-pastel.png" imageAlt="Бүдэг өнгийн мэдрэхүйн матт">
        <p>Хүүхдийн мэдрэхүй, тэнцвэр, хөдөлгөөнийг зэрэг хөгжүүлэх тоглоомон орчин юм.</p>
        <CheckList
          items={[
            "Зөөлөн, хатууг ялгаж сурна",
            "Овгор, товгорыг мэдэрнэ",
            "Биеийн байрлалаа хянаж сурна",
            "Тэнцвэрээ ажиллуулна",
          ]}
        />
      </StoryBlock>

      <StoryBlock title="6 төрлийн өөр бүтэцтэй гадаргуу" image="/images/mat-bright.png" imageAlt="Тод өнгийн мэдрэхүйн матт" reverse>
        <p>Нэг хэсгээс нөгөөд гишгэх бүрт хүүхэд алхалтаа хянаж, тэнцвэрээ барьж, бүх биеэ зэрэг ажиллуулна.</p>
        <p className="mt-4">Мэдрэхүй, булчин, хөдөлгөөний хөгжил — нэг дор.</p>
        <a
          href="#products"
          className="mt-8 inline-flex h-12 items-center rounded-full bg-[#1E2643] px-7 text-base font-medium text-white transition hover:bg-[#141A30]"
        >
          Өнгөө сонгох
        </a>
      </StoryBlock>
    </div>
  </section>
);

/* ── About us (founder's own text) ───────────────────────── */

const aboutH3 = "font-display mt-12 text-[1.5rem] leading-tight font-medium text-[#1E2643] sm:text-[1.75rem]";
const cite = "align-super text-xs font-medium text-[#1E2643] underline underline-offset-2";

const CRITERIA = [
  "Хүүхдийн хөгжлийг дэмжих ач холбогдол",
  "Материалын чанар, аюулгүй байдлын стандарт",
  "Өдөр тутам ашиглахад хялбар байдал",
  "Олон янзаар баяжуулан тоглох боломж",
  "Хүүхэд өсөж, чадвар нь нэмэгдэхийн хэрээр хэрэглээг нь өөрчлөн, удаан хугацаанд ашиглах боломж",
  "Гэр бүлээрээ хамтдаа тоглоход тохиромжтой байдал",
];

export const FounderStory = () => (
  <section id="story" className="scroll-mt-24 bg-white">
    <div className={`${container} py-20 sm:py-28`}>
      <h2 className={sectionTitle}>Бидний тухай</h2>
      <div className="mx-auto mt-12 max-w-3xl space-y-5 text-base leading-relaxed text-[#1E2643]/80 sm:text-lg">
        <p>
          Хүүхэд гараараа хүрч, мэдэрч, хөлөөрөө гишгэж, хөдөлж, тоглох замаар өөрийгөө болон хүрээлэн буй орчноо танин
          мэддэг. Тэдний хувьд тоглоом нь зугаатай цаг өнгөрүүлэхээс гадна суралцах, хөгжих чухал боломж юм.
        </p>
        <p>
          Hudul Guun нь хүүхдийн өдөр тутмын хөдөлгөөнийг нэмэгдүүлж, гэртээ тоглонгоо хөгжих боломжийг бүрдүүлэх зорилгоор
          бий болсон.
        </p>

        <h3 className={aboutH3}>Бидний түүх</h3>
        <p>Hudul Guun-ийн үүсгэн байгуулагч нь сэтгэл зүйч мэргэжилтэй, хоёр хүүхдийн ээж.</p>
        <p>
          Ээж болсноор хүүхдэд өдөр бүр хөдөлж, чөлөөтэй тоглох орчин бүрдүүлэх нь ямар чухал болохыг илүү гүнзгий мэдрэх
          болсон. Хүйтэн, салхитай цаг агаар, хотын амьдралын нөхцөл, завгүй өдрүүдээс шалтгаалан хүүхдүүдээ гадаа тоглуулах
          боломж тэр бүр олддоггүй.
        </p>
        <p>
          Тиймээс гэртээ өнгөрүүлж буй цагийг хэрхэн илүү идэвхтэй, сонирхолтой, хүүхдийн хөдөлгөөнийг дэмжсэн цаг болгох вэ?
        </p>
        <p>Энэхүү асуултаас хүүхдийн хөгжлийг дэмжих Hudul Guun-ийн санаа төрсөн юм.</p>

        <h3 className={aboutH3}>Яагаад хөдөлгөөн, тоглоом гэж?</h3>
        <p>
          Дэлхийн эрүүл мэндийн байгууллага (WHO) бага насны хүүхдийн эрүүл өсөлт, хөгжлийг дэмжихийн тулд өдөр бүр идэвхтэй
          хөдөлж, удаан хугацаагаар хөдөлгөөнгүй суух болон дэлгэцийн хэрэглээг хязгаарлахыг зөвлөдөг.{" "}
          <a href="#source-1" className={cite}>
            [1]
          </a>
        </p>
        <p>
          Мөн Америкийн Хүүхдийн Эмч нарын Академийн (AAP) судалгаанд тулгуурласан тайланд тоглоом нь хүүхдийн бие бялдар,
          танин мэдэхүй, хэл яриа, нийгэм-сэтгэл хөдлөлийн хөгжил болон өөрийгөө зохицуулах чадварыг дэмждэг болохыг онцолсон
          байдаг.{" "}
          <a href="#source-2" className={cite}>
            [2]
          </a>
        </p>
        <p>
          Хамтдаа тоглох нь эцэг эхэд хүүхдээ илүү сайн таньж мэдэх, дотно харилцаагаа бэхжүүлэх, харин хүүхдэд танин
          мэдэхүй, хэл яриа, харилцааны чадвараа хөгжүүлэх боломжийг олгодог.
        </p>

        <h3 className={aboutH3}>Бид бүтээгдэхүүнээ хэрхэн сонгодог вэ?</h3>
        <p>
          2026 оны 3 дугаар сарын 19-нөөс эхлэн бид хүүхдийн мэдрэхүй, булчингийн хөгжил, тэнцвэр болон хөдөлгөөний
          зохицуулалтыг дэмжих хэрэгслүүдийг санал болгож байна.
        </p>
        <p>Бүтээгдэхүүнээ сонгохдоо дараах шалгуурыг чухалчилдаг.</p>
        <CheckList items={CRITERIA} />
        <p>
          Бүтээгдэхүүний аюулгүй байдлыг үнэлэхдээ ямар стандартын дагуу лабораторийн шинжилгээ хийсэн болон шинжилгээний үр
          дүнг заавал нягталдаг.
        </p>

        <h3 className={aboutH3}>Бидний зорилго</h3>
        <p>
          Бид мэргэжлийн туршлага, шинжлэх ухааны судалгаанд тулгуурласан мэдлэг, тоглоомд суурилсан хүүхдийн хөгжлийг дэмжих
          хэрэгсэл болон гэртээ хэрэгжүүлэх тоглоомын санааг эцэг эхчүүдтэй хуваалцаж, хүүхдийн хөгжлийг хамтдаа дэмжихийг
          зорьдог.
        </p>
        <p>
          Цаашид гэр бүлүүд ирж хамтдаа тоглох, бүтээгдэхүүнээ туршиж үзэх, хүүхдийн хөгжлийн талаар суралцах боломжтой орчин
          бүрдүүлж, хүүхдийн хөгжлийг дэмжих монгол брэнд болон өсөхийг зорьж байна.
        </p>
        <blockquote className="border-l-4 border-[#1E2643] pl-5 font-medium text-[#1E2643]">
          Хүүхдийн хөгжлийг дэмжихийн тулд заавал том зүйл хийх шаардлагагүй. Гэртээ хамтдаа хөдөлж, тоглох энгийн мөчүүдээс ч
          эхэлж болно.
        </blockquote>
        <p className="font-semibold text-[#1E2643]">Hudul Guun — Хүүхдийн хөгжил дэмжих хэрэгсэл</p>

        <div className="mt-12 border-t border-[#1E2643]/10 pt-6 text-sm leading-relaxed text-[#1E2643]/65">
          <h3 className="font-semibold text-[#1E2643]">Эх сурвалж</h3>
          <ol className="mt-3 space-y-4">
            <li id="source-1" className="scroll-mt-24">
              [1] World Health Organization (WHO). (2019). Guidelines on physical activity, sedentary behaviour and sleep for
              children under 5 years of age. Дэлхийн эрүүл мэндийн байгууллагаас гаргасан тав хүртэлх насны хүүхдийн
              хөдөлгөөн, хөдөлгөөнгүй өнгөрүүлэх хугацаа, дэлгэцийн хэрэглээ болон нойрны талаарх зөвлөмж.{" "}
              <a
                href="https://www.who.int/publications/i/item/9789241550536"
                target="_blank"
                rel="noopener noreferrer"
                className="break-all underline underline-offset-2"
              >
                https://www.who.int/publications/i/item/9789241550536
              </a>
            </li>
            <li id="source-2" className="scroll-mt-24">
              [2] Yogman, M., Garner, A., Hutchinson, J., Hirsh-Pasek, K., &amp; Golinkoff, R. M. (2018). The Power of Play: A
              Pediatric Role in Enhancing Development in Young Children. Pediatrics, 142(3), e20182058. Америкийн Хүүхдийн Эмч
              нарын Академийн хүүхдийн хөгжил, суралцах үйл явц болон эцэг эх, хүүхдийн харилцаанд тоглоомын үзүүлэх ач
              холбогдлын талаарх шинжлэх ухааны нотолгоонд тулгуурласан тайлан.{" "}
              <a
                href="https://doi.org/10.1542/peds.2018-2058"
                target="_blank"
                rel="noopener noreferrer"
                className="break-all underline underline-offset-2"
              >
                https://doi.org/10.1542/peds.2018-2058
              </a>
            </li>
          </ol>
        </div>
      </div>
    </div>
  </section>
);

/* ── How to use ─────────────────────────────────────────────── */

const USES = [
  "Өглөө хөл нүцгэн алхуулах",
  "Тоглоомын зам болгох",
  "“Өнгөн дээр үсэр” тоглоом",
  "Баруун/зүүн, удаан/хурдан алхуулах",
  "Нүдээ аниад мэдрэх тоглоом",
  "Гадаах мэдрэх орчныг гэртээ бүрдүүлэх",
];

export const HowToUse = () => (
  <section className="bg-[#F6F6F6]">
    <div className={`${container} py-20 sm:py-28`}>
      <h2 className={sectionTitle}>Яаж ашиглах вэ?</h2>
      <ul className="mx-auto mt-12 grid max-w-5xl gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {USES.map((u) => (
          <li key={u} className="rounded-2xl bg-white px-6 py-5 text-base font-medium text-[#1E2643]">
            {u}
          </li>
        ))}
      </ul>
    </div>
  </section>
);

/* ── 7 ways to play: numbered list ──────────────────────────── */

const WAYS = [
  { title: "Нэг хөл дээр үсрэх", text: "Тэнцвэр, гуяны булчин" },
  { title: "Хавсралттай үсрэлт", text: "Бүх биеийн булчинг идэвхжүүлнэ" },
  { title: "Хажуу тийшээ эргэх", text: "Хэвлий, нурууны булчин, тэнцвэр" },
  { title: "Эвлүүлж тоглох", text: "Гар хурууны нарийн булчин, анхаарал төвлөрөлт" },
  { title: "Аав, ээжтэйгээ хамт тоглох", text: "Харилцаа, ээлжлэх, дараалал, дуурайх чадвар" },
  { title: "Олон янзаар үсрэх", text: "Хүч, хурд, мэдрэхүй" },
  { title: "Нүдээ боож хэлбэр дүрс таах", text: "Төсөөлөл, эргэцүүлэл, хурууны мэдрэхүй" },
];

export const PlayWays = ({ prices }: { prices: HomePrice[] }) => (
  <section id="play" className="scroll-mt-24 bg-white">
    <div className={`${container} py-20 sm:py-28`}>
      <h2 className={sectionTitle}>7 хөгжилтэй арга</h2>
      <p className={sectionLead}>Нэг матт — олон тоглоом. Хүүхэд тань тоглож байхдаа хөгжинө.</p>

      <ol className="mx-auto mt-12 grid max-w-5xl gap-x-16 md:grid-cols-2">
        {WAYS.map((w, i) => (
          <li key={w.title} className="flex gap-5 border-t border-[#1E2643]/10 py-6">
            <span className="font-display w-8 shrink-0 text-lg font-medium text-[#1E2643]/40">{i + 1}</span>
            <div>
              <h3 className="text-lg font-semibold text-[#1E2643]">{w.title}</h3>
              <p className="mt-1 text-[#1E2643]/65">{w.text}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-12 text-center">
        <a
          href="#products"
          className="inline-flex h-12 items-center rounded-full bg-[#1E2643] px-7 text-base font-medium text-white transition hover:bg-[#141A30]"
        >
          Захиалах · {formatPrice(prices.find((p) => p.key === "mat")?.price ?? 99000)}
        </a>
      </div>
    </div>
  </section>
);

/* ── Safety / materials: certification-style row ────────────── */

const SAFETY = [
  { icon: ShieldCheck, title: "TPE материал", text: "EN71 стандарттай" },
  { icon: Footprints, title: "Хальтирдаггүй", text: "Шалан дээр тогтвортой" },
  { icon: Puzzle, title: "Хөнгөн, эвлүүлдэг", text: "6 ширхэг нэг багц" },
  { icon: Sparkles, title: "Цэвэрлэхэд амар", text: "Өдөр бүр хэрэглэхэд тохиромжтой" },
];

export const Safety = () => (
  <section id="safety" className="scroll-mt-24 bg-[#F6F6F6]">
    <div className={`${container} py-20 sm:py-28`}>
      <h2 className={sectionTitle}>Аюулгүй & практик</h2>
      <p className={sectionLead}>Хүүхдэд аюулгүй, эцэг эхэд хэрэглэхэд амар.</p>
      <ul className="mx-auto mt-14 grid max-w-5xl grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
        {SAFETY.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex flex-col items-center text-center">
            <span className="flex size-16 items-center justify-center rounded-full bg-white">
              <Icon className="size-7 text-[#1E2643]" strokeWidth={1.5} aria-hidden />
            </span>
            <span className="mt-4 text-base font-semibold text-[#1E2643]">{title}</span>
            <span className="mt-1 text-sm text-[#1E2643]/65">{text}</span>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

/* ── FAQ ────────────────────────────────────────────────────── */

const faqItems = (prices: HomePrice[]) => [
  { q: "Багцад юу багтсан бэ?", a: "6 өөр төрлийн гадаргуутай, 6 ширхэг матт нэг багцад багтана." },
  {
    q: "Ямар өнгөтэй вэ?",
    a: "Бүдэг өнгө (цайвар цэнхэр, шар, ягаан, цайвар ногоон, цайвар нил ягаан, оюу) болон Тод өнгө (цэнхэр, шар, улаан, ногоон, нил ягаан, улбар шар) гэсэн 2 сонголттой.",
  },
  { q: "Ямар материалаар хийсэн бэ?", a: "EN71 стандарттай TPE материалаар хийсэн. Хальтирдаггүй, хөнгөн, цэвэрлэхэд амар." },
  {
    q: "Анх яаж эхлүүлэх вэ?",
    a: "Жижиг хүүхдийг эхлээд оймстой алхуулж дасгаарай. Дассаны дараа хөл нүцгэн алхуулна. Маттыг тэгш, хуурай гадаргуу дээр дэлгэнэ.",
  },
  {
    q: "Бараа баталгаатай юу?",
    a: "Мэдрэхүйн матт EN71 тестийн тайлантай. Тэнцвэрийн чулуу, зам, дугуйт суурийг Springbuds брэндийн албан ёсны борлуулагчийн эрхтэйгээр (2027.11.10 хүртэл) нийлүүлж байна.",
  },
  { q: "Үнэ хэд вэ?", a: `${prices.map((p) => `${p.label} ${formatPrice(p.price)}`).join(", ")}.` },
  { q: "Төлбөрөө хэрхэн төлөх вэ?", a: "Захиалга өгсний дараа дансаар шилжүүлнэ. Гүйлгээний утга дээр захиалгын дугаараа бичнэ үү." },
  { q: "Хүргэлт хийдэг үү?", a: "Улаанбаатар хот дотор хүргэлт 9,000₮. Мөн очиж авах боломжтой:\n• Яармаг, Ханбогд хотхон 402 байр\n• Жуков, Ромео Жульетта хотхон 46Б байр" },
  { q: "Бүртгүүлэхгүйгээр захиалж болох уу?", a: "Болно. Нэр, утас, хаягаа оруулаад шууд захиална." },
];

export const Faq = ({ prices }: { prices: HomePrice[] }) => (
  <section id="faq" className="scroll-mt-24 bg-white">
    <div className={`${container} py-20 sm:py-28`}>
      <h2 className={sectionTitle}>Түгээмэл асуулт</h2>
      <div className="mx-auto mt-12 max-w-3xl border-t border-[#1E2643]/10">
        {faqItems(prices).map((f) => (
          <details key={f.q} className="group border-b border-[#1E2643]/10">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-base font-medium text-[#1E2643] sm:text-lg [&::-webkit-details-marker]:hidden">
              {f.q}
              <Plus className="size-5 shrink-0 transition-transform duration-200 group-open:rotate-45" aria-hidden />
            </summary>
            <p className="pb-6 text-base whitespace-pre-line text-[#1E2643]/70">{f.a}</p>
          </details>
        ))}
      </div>
      <p className="mt-10 text-center text-base text-[#1E2643]/70">
        Өөр асуулт байна уу?{" "}
        <a href={MESSENGER_URL} target="_blank" rel="noopener noreferrer" className="font-medium text-[#1E2643] underline underline-offset-4">
          Messenger-ээр бичээрэй
        </a>
      </p>
    </div>
  </section>
);
