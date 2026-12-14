// Short card copy for the launch products, keyed by product id. Prices, photos and the full
// description still come from the database; products not listed here show their own name and
// the first line of their description.

export type ProductContent = {
  /** Display name on the shop, cart and checkout. */
  name: string;
  summary: string;
  age: string;
  tags: string[];
  benefit?: string;
  /** Questions about this product, shown under its description. "Үнэ хэд вэ?" is added from the live price. */
  faq?: { q: string; a: string }[];
  /** Alt text describes one specific photo, so it is only used while that photo is in place. */
  photo: { id: string; alt: string };
};

const mat = (photo: ProductContent["photo"]): ProductContent => ({
  name: "Мэдрэхүйн матт (6 ш)",
  summary: "6 өөр гадаргуутай матт. Хүүхэд хөл нүцгэн алхаж, үсэрч, хөлийн улаараа мэдэрч сурна.",
  age: "Бүх насныханд",
  tags: ["Мэдрэхүй", "Тэнцвэр", "Булчин"],
  benefit: "Нас, жингийн хязгаарлалтгүй — гэр бүлээрээ тоглоход тохиромжтой.",
  faq: [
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
    { q: "Бараа баталгаатай юу?", a: "Мэдрэхүйн матт EN71 тестийн тайлантай." },
  ],
  photo,
});

const MAT_PASTEL = "6af9c1ee57b45c7af7fe3fed";
const MAT_BRIGHT = "6af034fcab3711288aae3c07";
const STONES = "6b0559104d6d7cefa0ec923a";

// Answers follow the product info sheets (Stone, Duo, Triple pack) and Springbuds' material page.
const EPP =
  "Чулуу: байгальд ээлтэй EPP (хөөсөн полипропилен) материал. Энэ материалыг дугуйн хамгаалалтын дуулга, автомашины бампер, хоол хүргэлтийн саванд өргөн хэрэглэдэг.\n" +
  "• Усанд тэсвэртэй: бохирдол амархан арилна, усаар зайлахад цэвэрхэн болно.\n" +
  "• Хэлбэрээ хадгална: хүнд даралтад амархан хэлбэрээ алддаггүй.\n" +
  "• Хөнгөн: өргөж, зөөвөрлөхөд амархан.\n" +
  "• GB 6675 тоглоомын аюулгүй байдлын стандартын шаардлага хангасан.";
type Faq = NonNullable<ProductContent["faq"]>;
const springbudsFaq = (items: Faq): Faq => [
  ...items,
  { q: "Хэдэн настай хүүхдэд тохирох вэ?", a: "3 наснаас дээш." },
  {
    q: "Бараа баталгаатай юу?",
    a: "Тэнцвэрийн чулуу, зам, дугуйт суурийг Springbuds брэндийн албан ёсны борлуулагчийн эрхтэйгээр (2027.11.10 хүртэл) нийлүүлж байна.",
  },
];
const STONES_FAQ = springbudsFaq([
  { q: "Багцад юу багтсан бэ?", a: "Солонгын 6 өнгийн 6 ширхэг чулуу. Нэг чулуу Ø27 × 12 см орчим." },
  { q: "Ямар материалаар хийсэн бэ?", a: EPP },
  {
    q: "Хэрхэн аюулгүй хэрэглэх вэ?",
    a: "Халтиргааны эсрэг наалтыг зөв байрлуулна. Тэгш, хуурай гадаргуу дээр чулуудыг хөдөлгөөнгүй байрлуулж, том хүний хяналттай хэрэглэнэ.",
  },
]);
const PATH_FAQ = springbudsFaq([
  { q: "Багцад юу багтсан бэ?", a: "Stepping stones чулуу болон тэнцвэрийн модон зам. Нэг чулуу 27 × 12 см орчим." },
  { q: "Ямар материалаар хийсэн бэ?", a: EPP + "\n\nМодон зам: E0 ангиллын модон хавтан, 1.8 см зузаан." },
  {
    q: "Хэрхэн аюулгүй хэрэглэх вэ?",
    a: "Тэгш, хуурай гадаргуу дээр модон замын үзүүрийг чулуунд бүрэн суулгаж, том хүний хяналттай хэрэглэнэ.",
  },
]);
const PATH_WHEEL_FAQ = springbudsFaq([
  { q: "Багцад юу багтсан бэ?", a: "Stepping stones чулуу, тэнцвэрийн модон зам, 2 дугуйт суурь." },
  {
    q: "Ямар материалаар хийсэн бэ?",
    a: EPP + "\n\nМодон зам: E0 ангиллын модон хавтан.\nДугуйт суурь: E0 хус модон хавтан, 360° эргэдэг зөөлөн PP + TPR дугуйтай.",
  },
  {
    q: "Хэрхэн аюулгүй хэрэглэх вэ?",
    a: "Дугуйт суурийг зөвхөн сууж хэрэглэнэ. Дээр нь зогсохгүй, шат, налуу болон нойтон гадаргуу дээр ашиглахгүй. Дугуйт суурийн хөдөлгөөнтэй үеийн даац 40 кг хүртэл.",
  },
]);
const PATH_SET = "6b055a4efd1595de722c3cae";
const PATH_WHEEL_SET = "6b055ab9fd1595de722c3cb8";

const CONTENT: Record<string, ProductContent> = {
  [MAT_PASTEL]: mat({ id: "wbwnyydhbbuwvlds0ob7", alt: "Бүдэг өнгийн 6 ширхэг мэдрэхүйн матт" }),
  [MAT_BRIGHT]: mat({ id: "nswlfhxmc3i0p64vtq3f", alt: "Тод өнгийн 6 ширхэг мэдрэхүйн матт" }),
  [STONES]: {
    name: "Stepping stones (6 ш)",
    summary: "Солонгын 6 өнгийн чулуу. Тэнцвэр, алхааны зай, өнгө таних чадварыг тоглоомоор дэмжинэ.",
    age: "3+",
    tags: ["Тэнцвэр", "Булчин"],
    faq: STONES_FAQ,
    photo: { id: "i8oxzm6debqcw5v2kmah", alt: "Хүүхдүүд солонгын өнгийн чулуун дээр алхаж, чулуу өрж тоглож байна" },
  },
  [PATH_SET]: {
    name: "Тэнцвэрийн зам + Stepping stones",
    summary: "Чулуу, модон замаар хүүхэд өөрөө зам зохиож, тэнцвэрээ хадгалан алхана.",
    age: "3+",
    tags: ["Тэнцвэр"],
    faq: PATH_FAQ,
    photo: { id: "zrt62nn4cnyaxmwluvz2", alt: "Хүүхэд өнгөт чулуу, модон замаар тэнцвэрээ хадгалан алхаж байна" },
  },
  [PATH_WHEEL_SET]: {
    name: "Тэнцвэрийн зам + Stepping stones + 2 дугуйт суурь",
    summary: "Зам дээр алхахаас гадна 2 дугуйт суурин дээр сууж, хөлөөрөө түлхэн хамт тоглоно.",
    age: "3+",
    tags: ["Тэнцвэр", "Булчин"],
    faq: PATH_WHEEL_FAQ,
    photo: { id: "qfdemc4ufduiji9pvtdq", alt: "Хүүхэд дугуйт суурьтай модон зам дээр хэвтэж, гараараа түлхэн тоглож байна" },
  },
};

export const getContent = (productId: string): ProductContent | undefined => CONTENT[productId];

/** Products that share one comment list: the two sensory mat colours are one product to customers. */
export const getReviewGroup = (productId: string): string[] =>
  [MAT_PASTEL, MAT_BRIGHT].includes(productId) ? [MAT_PASTEL, MAT_BRIGHT] : [productId];

export const getPhotoAlt = (product: { _id: string; foodName: string; image: string }): string => {
  const photo = CONTENT[product._id]?.photo;
  return photo && product.image.includes(photo.id) ? photo.alt : `${product.foodName} — бүтээгдэхүүний зураг`;
};

/** Products quoted in the homepage text. `fallback` is used only if the API can't be reached. */
export const PRICE_LIST = [
  { key: "mat", ids: [MAT_BRIGHT, MAT_PASTEL], label: "Мэдрэхүйн матт", fallback: 99000 },
  { key: "stones", ids: [STONES], label: "Stepping stones", fallback: 139000 },
  { key: "path", ids: [PATH_SET], label: "Тэнцвэрийн зам + Stepping stones", fallback: 289000 },
  { key: "pathWheel", ids: [PATH_WHEEL_SET], label: "Тэнцвэрийн зам + Stepping stones + Дугуйт суурь", fallback: 359000 },
] as const;

/** Card texts as the admin edits them (/admin/content → "Бүтээгдэхүүний карт"). Photos stay above. */
export type ProductCardText = {
  id: string;
  name: string;
  summary: string;
  age: string;
  tags: string[];
  benefit: string;
  faq: { q: string; a: string }[];
};

export const PRODUCT_CARD_DEFAULTS: ProductCardText[] = Object.entries(CONTENT).map(([id, c]) => ({
  id,
  name: c.name,
  summary: c.summary,
  age: c.age,
  tags: c.tags,
  benefit: c.benefit ?? "",
  faq: c.faq ?? [],
}));

/** Built-in content with the admin's edited card text on top. */
export const withCardText = (productId: string, cards: ProductCardText[]): ProductContent | undefined => {
  const base = CONTENT[productId];
  const card = cards.find((c) => c.id === productId);
  if (!base || !card) return base;
  return {
    ...base,
    name: card.name || base.name,
    summary: card.summary,
    age: card.age,
    tags: card.tags,
    benefit: card.benefit || undefined,
    faq: card.faq,
  };
};
