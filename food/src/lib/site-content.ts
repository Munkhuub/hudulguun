// Every storefront text and photo an admin can change in /admin/content. The values here are the defaults;
// edited sections are stored by the API (/api/content) and merged on top with `mergeContent`.
import { ABOUT_BODY, ABOUT_SOURCES } from "@/content/about-article";
import { IDEAS } from "@/content/play-ideas";
import { SAFETY_ARTICLE, SAFETY_INTRO, SAFETY_TITLE } from "@/content/safety-article";
import { PRODUCT_CARD_DEFAULTS } from "@/lib/product-content";

export type Field =
  | { key: string; label: string; type: "text" | "textarea" | "markdown" | "lines"; help?: string }
  | {
      key: string;
      label: string;
      type: "image";
      help: string;
      /** Tailwind classes of the editor preview: the shape (and backdrop) the photo has on the site. */
      preview: string;
      /** Show the whole picture instead of cropping it to the shape (logos). */
      contain?: boolean;
    }
  | {
      key: string;
      label: string;
      type: "items";
      fields: Field[];
      /** Fixed list: items can be edited but not added or removed (age filters and icons are tied to them). */
      fixed?: boolean;
      /** Field shown as each item's heading in the editor. */
      itemTitle?: string;
      help?: string;
    };

export type SectionDef = { id: keyof SiteContent; title: string; help?: string; fields: Field[] };

const MD_HELP =
  "## Том гарчиг · ### Жижиг гарчиг · - жагсаалт · **тод** · *налуу* · > ишлэл · --- зураас. Догол мөрийн хооронд хоосон мөр үлдээнэ. Холбоосыг https://… гэж бичихэд л болно.";
const LINES_HELP = "Мөр бүрт нэг зүйл.";
const CHECK_HELP = "Мөр бүрт нэг зүйл. ✓ тэмдэг автоматаар тавигдана; «:»-оор төгссөн мөр ✓-гүй гарчиг болно.";
const PARAS_HELP = "Догол мөрийн хооронд хоосон мөр үлдээнэ.";

export const DEFAULT_CONTENT = {
  seo: {
    title: "Hudul Guun — Хүүхдийн хөгжлийг дэмжих тоглоом, хэрэгсэл",
    description:
      "Хүүхдийн мэдрэхүй, тэнцвэр, булчингийн хөгжлийг тоглоомоор дэмжих хэрэгслүүд. EN71, GB 6675 стандарттай. Улаанбаатарт хүргэлттэй.",
    image: "/og.jpg",
  },
  images: {
    logo: "/images/logo.png",
    logoWhite: "/images/logo-white.png",
    auth: "/images/mat-bright.png",
  },
  nav: {
    about: "Бидний тухай",
    shop: "Дэлгүүр",
    products: "Бүтээгдэхүүн",
    play: "Тоглох арга",
    development: "Хөдөлгөөний хөгжил",
    safety: "Аюулгүй байдал",
    faq: "Асуулт хариулт",
    contact: "Холбоо барих",
  },
  hero: {
    title: "Өвөл ч гэсэн гэртээ хөдөлгөөнтэй тоглоё",
    text: "Мэдрэхүй, тэнцвэр, булчингийн хөгжлийг тоглоомоор дэмжих хэрэгслүүд. Улаанбаатар даяар хүргэлттэй.",
    button: "Бүтээгдэхүүн үзэх",
    trust: "EN71 · GB 6675 стандарт · Springbuds-ийн албан ёсны борлуулагч · Messenger-ээр зөвлөгөө",
    image: "/images/hero-kids.jpg",
    imageAlt: "Хоёр хүүхэд тэнцвэрийн зам дээр сууж тоглож байна, эргэн тойронд нь мэдрэхүйн маттууд дэлгээстэй",
  },
  products: {
    title: "Бүтээгдэхүүн",
    lead: "Тоглож хөгжих хэрэгслүүд — Улаанбаатар даяар хүргэлттэй.",
  },
  story: {
    title1: "Хүүхэд хөлөөрөө мэдэрч сурна",
    text1: "Хүүхдийн мэдрэхүй, тэнцвэр, хөдөлгөөнийг зэрэг хөгжүүлэх тоглоомон орчин юм.",
    points1: ["Зөөлөн, хатууг ялгаж сурна", "Овгор, товгорыг мэдэрнэ", "Биеийн байрлалаа хянаж сурна", "Тэнцвэрээ ажиллуулна"],
    image1: "/images/story/hand-on-mat.jpg",
    imageAlt1: "Хүүхэд мэдрэхүйн маттын овгор гадаргууг гараараа тэмтэрч байна",
    title2: "6 төрлийн өөр бүтэцтэй гадаргуу",
    text2:
      "Нэг хэсгээс нөгөөд гишгэх бүрт хүүхэд алхалтаа хянаж, тэнцвэрээ барьж, бүх биеэ зэрэг ажиллуулна.\n\nМэдрэхүй, булчин, хөдөлгөөний хөгжил — нэг дор.",
    button2: "Өнгөө сонгох",
    image2: "/images/story/feet-on-mat.jpg",
    imageAlt2: "Хүүхэд мэдрэхүйн матт дээр хөл нүцгэн гишгэж байна",
  },
  playIdeas: {
    title: "Гэртээ ингэж тоглодог",
    lead: "{тоо} тоглох арга. Хүүхдийнхээ насыг сонгоод тохирохыг нь олоорой.",
    showAll: "Бүгдийг харах",
    ideas: IDEAS.map((i) => ({
      title: i.title,
      how: i.how,
      age: i.age,
      skills: i.skills,
      product: i.product,
      image: i.image?.src ?? "",
      imageAlt: i.image?.alt ?? "",
    })),
  },
  development: {
    title: "Хүүхдийн хөдөлгөөний хөгжил",
    lead: "Хүүхэд хөдөлж байж сурдаг. Өдөр тутмын энгийн тоглоом бие, тархи, сэтгэл хөдлөлийн хөгжлийг нь зэрэг дэмждэг.",
    blocks: [
      {
        title: "Хөдөлгөөний хөгжил гэж юу вэ?",
        text: "Хүүхэд толгойгоо даах, эргэх, суух, мөлхөх, алхах, гүйх, үсрэх зэргээр биеэ удирдаж сурах үйл явцыг хэлнэ. Энэ нь гурван хэсгээс бүрддэг.",
        points: [
          "Том хөдөлгөөн — алхах, гүйх, үсрэх, авирах, тэнцвэрээ барих",
          "Нарийн хөдөлгөөн — барих, атгах, эвлүүлэх, зурах зэрэг гар, хурууны хөдөлгөөн",
          "Мэдрэхүй — гадаргуу, биеийн байрлалаа мэдэрч, хөдөлгөөнөө тохируулах",
        ],
      },
      {
        title: "Яагаад чухал вэ?",
        text: "Бага насанд хөдөлгөөн бол хөгжлийн суурь. Хүүхэд хөдөлж, тоглож байхдаа олон чадварыг зэрэг эзэмшдэг.",
        points: [
          "Булчин, яс чангарч, тэнцвэр, зохицуулалт сайжирна",
          "Орчноо өөрөө судалж, өөртөө итгэлтэй болно",
          "Анхаарал төвлөрүүлэх, дараалал дагах чадвар тоглоомоор хөгжинө",
          "Бусадтай хамт тоглож, ээлжлэх, харилцах чадвар суурилна",
        ],
      },
      {
        title: "Гэртээ яагаад хөдөлгөөнтэй орчин бүрдүүлэх вэ?",
        text: "Урт хүйтэн өвөл, агаарын бохирдлын улмаас манай хүүхдүүд жилийн ихэнх хугацааг гэртээ өнгөрөөдөг.",
        points: [
          "Гадаа гарах боломжгүй өдөр ч хүүхэд өдөр бүр хөдөлж чадна",
          "Дэлгэцийн өмнө суух цагийг хөдөлгөөнтэй тоглоомоор орлуулна",
          "Танил, аюулгүй орчинд шинэ хөдөлгөөнийг зоригтой туршина",
          "Аав, ээжтэйгээ хамт тоглож, харилцаагаа бэхжүүлнэ",
        ],
      },
    ],
    note: "Дэлхийн эрүүл мэндийн байгууллага (ДЭМБ) 1–4 насны хүүхдийг өдөрт нийт 180-аас доошгүй минут янз бүрийн хөдөлгөөнтэй тоглуулахыг зөвлөдөг.",
    button: "Бүтээгдэхүүн үзэх",
  },
  safety: {
    title: "Аюулгүй & практик",
    lead: "Бүх бүтээгдэхүүнээ аюулгүй байдлын стандарт, шинжилгээний тайлангаар нь нягталж сонгодог. Та итгэлтэй сонгоорой.",
    intro: SAFETY_INTRO.join("\n\n"),
    points: [
      { title: "Олон улсын стандарт", text: "EN71, GB 6675 шаардлага хангасан" },
      { title: "Шинжилгээний тайлантай", text: "Лабораторийн дүнг нь нягталсан" },
      { title: "Албан ёсны борлуулагч", text: "Springbuds брэндийн эрхтэй" },
      { title: "Итгэлтэй сонгоорой", text: "Нас, хэрэглэх зааврыг тодорхой бичсэн" },
    ],
    linkLabel: "Тоглоомын аюулгүй байдлын стандарт, шинжилгээний тайлбар",
    articleTitle: SAFETY_TITLE,
    article: SAFETY_ARTICLE,
  },
  about: {
    title: "Бидний тухай",
    body: ABOUT_BODY,
    sourcesTitle: "Эх сурвалж",
    sources: ABOUT_SOURCES,
  },
  faq: {
    title: "Түгээмэл асуулт",
    items: [
      { q: "Төлбөрөө хэрхэн төлөх вэ?", a: "Захиалга өгмөгц төлбөрийн хуудас нээгдэнэ. QR код эсвэл банкны аппаараа төлнө." },
      {
        q: "Хүргэлт хийдэг үү?",
        a: "Улаанбаатар хот дотор хүргэлт 9,000₮. Мөн очиж авах боломжтой:\n• Яармаг, Ханбогд хотхон 402 байр\n• Жуков, Ромео Жульетта хотхон 46Б байр",
      },
      { q: "Захиалахын тулд бүртгүүлэх үү?", a: "Тийм. Захиалгын хуудсан дээр имэйл, нууц үгээ оруулахад бүртгэл шууд үүснэ." },
    ],
    more: "Өөр асуулт байна уу?",
    moreLink: "Messenger-ээр бичээрэй",
  },
  footer: {
    tagline: "Хүүхдийн мэдрэхүй, тэнцвэр, хөдөлгөөнийг тоглоомоор хөгжүүлэх хэрэгслүүд.",
    menuTitle: "Цэс",
    contactTitle: "Холбоо барих",
    phone: "8904 0069",
    deliveryTitle: "Хүргэлт",
    delivery: "Хүргэлт 9,000₮ · Очиж авах: Яармаг, Жуков",
    copyright: "Hudul Guun. Бүх эрх хуулиар хамгаалагдсан.",
  },
  productCards: {
    items: PRODUCT_CARD_DEFAULTS,
  },
};

export type SiteContent = typeof DEFAULT_CONTENT;

const t = (key: string, label: string, help?: string): Field => ({ key, label, type: "text", help });
const ta = (key: string, label: string, help?: string): Field => ({ key, label, type: "textarea", help });
const md = (key: string, label: string): Field => ({ key, label, type: "markdown", help: MD_HELP });
const lines = (key: string, label: string, help = LINES_HELP): Field => ({ key, label, type: "lines", help });
const img = (key: string, label: string, help: string, preview: string, contain?: boolean): Field => ({
  key,
  label,
  type: "image",
  help,
  preview,
  contain,
});
const ALT_LABEL = "Зургийн тайлбар (харааны бэрхшээлтэй хүмүүст)";

export const SECTIONS: SectionDef[] = [
  {
    id: "hero",
    title: "Нүүр хэсэг (баннер)",
    fields: [
      t("title", "Гарчиг"),
      ta("text", "Тайлбар"),
      t("button", "Товчны текст"),
      t("trust", "Доод мөр (стандарт, итгэл)"),
      img("image", "Зураг", "«Баннер» хэсэгт идэвхтэй баннер байхгүй үед л харагдана. Дөрвөлжин, 1200×1200. Гол зүйлээ голд нь байрлуулна: утсан дээр дээд, доод захаас бага зэрэг тайрагдана.", "aspect-square max-w-xs"),
      t("imageAlt", ALT_LABEL),
    ],
  },
  { id: "products", title: "Бүтээгдэхүүн хэсэг", fields: [t("title", "Гарчиг"), ta("lead", "Тайлбар")] },
  {
    id: "productCards",
    title: "Бүтээгдэхүүний карт",
    help: "Бүтээгдэхүүний нэр, үнэ, зураг, «Дэлгэрэнгүй» тайлбарыг «Бүтээгдэхүүн» хэсгээс засна. Энд картын богино текст, асуултууд байна.",
    fields: [
      {
        key: "items",
        label: "Бүтээгдэхүүнүүд",
        type: "items",
        fixed: true,
        itemTitle: "name",
        fields: [
          t("name", "Сайт дээр харагдах нэр"),
          ta("summary", "Богино тайлбар"),
          t("age", "Нас"),
          lines("tags", "Шошго (Мэдрэхүй, Тэнцвэр …)"),
          ta("benefit", "Онцлох мөр (хоосон байж болно)"),
          {
            key: "faq",
            label: "Түгээмэл асуулт («Үнэ хэд вэ?» автоматаар нэмэгдэнэ)",
            type: "items",
            itemTitle: "q",
            fields: [t("q", "Асуулт"), ta("a", "Хариулт")],
          },
        ],
      },
    ],
  },
  {
    id: "story",
    title: "Мэдрэхүйн матт (2 зурагтай хэсэг)",
    fields: [
      t("title1", "1-р хэсгийн гарчиг"),
      ta("text1", "1-р хэсгийн текст"),
      lines("points1", "1-р хэсгийн жагсаалт", CHECK_HELP),
      img("image1", "1-р хэсгийн зураг", "Дөрвөлжин, 1000×1000-аас багагүй. Өөр харьцаатай бол захаас нь тайрагдана.", "aspect-square max-w-xs"),
      t("imageAlt1", `1-р хэсэг: ${ALT_LABEL}`),
      t("title2", "2-р хэсгийн гарчиг"),
      ta("text2", "2-р хэсгийн текст", PARAS_HELP),
      t("button2", "Товчны текст"),
      img("image2", "2-р хэсгийн зураг", "Дөрвөлжин, 1000×1000-аас багагүй. Өөр харьцаатай бол захаас нь тайрагдана.", "aspect-square max-w-xs"),
      t("imageAlt2", `2-р хэсэг: ${ALT_LABEL}`),
    ],
  },
  {
    id: "playIdeas",
    title: "Гэртээ ингэж тоглодог",
    help: "Насны шүүлтүүр нь тоглоом бүрт хэвээр үлдэнэ. Зураггүй тоглоомд ч зураг нэмж болно.",
    fields: [
      t("title", "Гарчиг"),
      ta("lead", "Тайлбар", "{тоо} гэсэн газар тоглох аргын тоо орно."),
      t("showAll", "«Бүгдийг харах» товч"),
      {
        key: "ideas",
        label: "Тоглох аргууд",
        type: "items",
        fixed: true,
        itemTitle: "title",
        fields: [
          t("title", "Нэр"),
          ta("how", "Яаж тоглох"),
          t("age", "Нас (картан дээр)"),
          lines("skills", "Чадварууд"),
          t("product", "Хэрэгсэл"),
          img("image", "Зураг", "Босоо 4:5, 1000×1250 орчим. Өөр харьцаатай бол захаас нь тайрагдана.", "aspect-[4/5] max-w-[240px]"),
          ta("imageAlt", ALT_LABEL),
        ],
      },
    ],
  },
  {
    id: "development",
    title: "Хөдөлгөөний хөгжил",
    fields: [
      t("title", "Гарчиг"),
      ta("lead", "Тайлбар"),
      {
        key: "blocks",
        label: "Гурван хэсэг",
        type: "items",
        fixed: true,
        itemTitle: "title",
        fields: [t("title", "Асуулт"), ta("text", "Тайлбар"), lines("points", "Гол санаанууд", CHECK_HELP)],
      },
      ta("note", "Доод тайлбар, эх сурвалж (хоосон байж болно)", "«Эх сурвалж» гэж тусдаа мөрөнд бичвэл түүнээс доошхи мөрүүд «Эх сурвалж» товчны ард нуугдана. Мөр бүрт нэг эх сурвалж."),
      t("button", "Товчны текст"),
    ],
  },
  {
    id: "safety",
    title: "Аюулгүй байдал",
    fields: [
      t("title", "Гарчиг"),
      ta("lead", "Дэд гарчиг"),
      ta("intro", "Танилцуулга (нүүр хуудас болон /safety хуудсанд)", PARAS_HELP),
      { key: "points", label: "Дүрстэй 4 мөр", type: "items", fixed: true, itemTitle: "title", fields: [t("title", "Гарчиг"), t("text", "Тайлбар")] },
      t("linkLabel", "Нийтлэл рүү очих товч"),
      t("articleTitle", "Нийтлэлийн гарчиг (/safety)"),
      md("article", "Нийтлэл (/safety)"),
    ],
  },
  {
    id: "about",
    title: "Бидний тухай",
    fields: [t("title", "Гарчиг"), md("body", "Текст"), t("sourcesTitle", "Эх сурвалж нээх товчны текст"), md("sources", "Эх сурвалж")],
  },
  {
    id: "faq",
    title: "Түгээмэл асуулт (нүүр хуудас)",
    fields: [
      t("title", "Гарчиг"),
      { key: "items", label: "Асуултууд", type: "items", itemTitle: "q", fields: [t("q", "Асуулт"), ta("a", "Хариулт")] },
      t("more", "Доод мөр"),
      t("moreLink", "Messenger холбоосын текст"),
    ],
  },
  {
    id: "nav",
    title: "Цэс",
    fields: [
      t("about", "Бидний тухай"),
      t("shop", "Дэлгүүр (дээд цэс)"),
      t("products", "Бүтээгдэхүүн (доод цэс)"),
      t("play", "Тоглох арга"),
      t("development", "Хөдөлгөөний хөгжил"),
      t("safety", "Аюулгүй байдал"),
      t("faq", "Асуулт хариулт"),
      t("contact", "Холбоо барих (утасны цэс)"),
    ],
  },
  {
    id: "footer",
    title: "Сайтын доод хэсэг",
    fields: [
      ta("tagline", "Богино тайлбар"),
      t("menuTitle", "Цэсний гарчиг"),
      t("contactTitle", "Холбоо барихын гарчиг"),
      t("phone", "Утасны дугаар"),
      t("deliveryTitle", "Хүргэлтийн гарчиг"),
      t("delivery", "Хүргэлтийн мөр"),
      t("copyright", "Зохиогчийн эрхийн мөр (оны дараа)"),
    ],
  },
  {
    id: "images",
    title: "Лого, бусад зураг",
    help: "Бүтээгдэхүүний зургийг «Бүтээгдэхүүн», нүүрний том зургийг «Баннер» цэснээс солино. Бусад зураг тухайн хэсэг дотроо байгаа.",
    fields: [
      img("logo", "Лого (дээд хэсэг)", "Цагаан дэвсгэр дээр харагдана. Тунгалаг дэвсгэртэй PNG, 800 пиксел орчим өргөн.", "h-36 max-w-xs bg-white", true),
      img("logoWhite", "Цагаан лого (доод хэсэг)", "Хар хөх дэвсгэр дээр харагдана. Тунгалаг дэвсгэртэй PNG.", "h-36 max-w-xs bg-[#1E2643]", true),
      img("auth", "Нэвтрэх, бүртгүүлэх хуудасны зураг", "Зөвхөн компьютер дээр харагдана. 1000 пикселээс багагүй өргөн.", "aspect-square max-w-xs bg-white", true),
    ],
  },
  {
    id: "seo",
    title: "Хайлт, Facebook-т харагдах",
    help: "Google хайлт болон Facebook-т линк хуваалцахад гарах гарчиг, тайлбар.",
    fields: [
      t("title", "Гарчиг"),
      ta("description", "Тайлбар"),
      img("image", "Facebook-т хуваалцахад гарах зураг", "1200×630. Facebook хуучин зургаа хэсэг хугацаанд хадгалж, шинэ нь оройтож харагдаж болно.", "aspect-[1200/630] max-w-md"),
    ],
  },
];

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => !!v && typeof v === "object" && !Array.isArray(v);

const blank = (fields: Field[]): Obj =>
  Object.fromEntries(fields.map((f) => [f.key, f.type === "lines" || f.type === "items" ? [] : ""]));

/** Takes from `override` only values of the right shape; everything else comes from `def`. */
export const mergeFields = (fields: Field[], def: Obj, override: unknown): Obj => {
  const out: Obj = { ...def };
  if (!isObj(override)) return out;
  for (const f of fields) {
    const o = override[f.key];
    if (f.type === "items") {
      if (!Array.isArray(o)) continue;
      const d = Array.isArray(def[f.key]) ? (def[f.key] as Obj[]) : [];
      out[f.key] = f.fixed
        ? d.map((item, i) => mergeFields(f.fields, item, o[i]))
        : o.filter(isObj).map((item) => mergeFields(f.fields, blank(f.fields), item));
    } else if (f.type === "lines") {
      if (Array.isArray(o) && o.every((x) => typeof x === "string")) out[f.key] = o.map((x) => x.trim()).filter(Boolean);
    } else if (f.type === "image") {
      // Only uploaded photos count; "" or a saved built-in path means the current built-in photo.
      if (typeof o === "string" && o.startsWith("https://")) out[f.key] = o;
    } else if (typeof o === "string") {
      out[f.key] = o;
    }
  }
  return out;
};

export const mergeContent = (overrides: unknown): SiteContent => {
  const out = { ...DEFAULT_CONTENT } as Record<string, unknown>;
  if (isObj(overrides)) {
    for (const s of SECTIONS) {
      if (overrides[s.id] !== undefined) {
        out[s.id] = mergeFields(s.fields, DEFAULT_CONTENT[s.id] as unknown as Obj, overrides[s.id]);
      }
    }
  }
  return out as unknown as SiteContent;
};

/** "Утас 8904 0069" → tel link. */
export const phoneHref = (phone: string) => {
  const digits = phone.replace(/\D/g, "");
  return digits.length === 8 ? `tel:+976${digits}` : `tel:${digits}`;
};

/** Splits text on blank lines into paragraphs. */
export const paragraphs = (text: string) =>
  text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
