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
  /** Alt text describes one specific photo, so it is only used while that photo is in place. */
  photo: { id: string; alt: string };
};

const mat = (photo: ProductContent["photo"]): ProductContent => ({
  name: "Мэдрэхүйн матт (6 ш)",
  summary: "6 өөр гадаргуутай матт. Хүүхэд хөл нүцгэн алхаж, үсэрч, хөлийн улаараа мэдэрч сурна.",
  age: "Бүх насныханд",
  tags: ["Мэдрэхүй", "Тэнцвэр", "Булчин"],
  benefit: "Нас, жингийн хязгаарлалтгүй — гэр бүлээрээ тоглоход тохиромжтой.",
  photo,
});

const MAT_PASTEL = "6af9c1ee57b45c7af7fe3fed";
const MAT_BRIGHT = "6af034fcab3711288aae3c07";
const STONES = "6b0559104d6d7cefa0ec923a";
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
    photo: { id: "i8oxzm6debqcw5v2kmah", alt: "Хүүхдүүд солонгын өнгийн чулуун дээр алхаж, чулуу өрж тоглож байна" },
  },
  [PATH_SET]: {
    name: "Тэнцвэрийн зам + Stepping stones",
    summary: "Чулуу, модон замаар хүүхэд өөрөө зам зохиож, тэнцвэрээ хадгалан алхана.",
    age: "3+",
    tags: ["Тэнцвэр"],
    photo: { id: "zrt62nn4cnyaxmwluvz2", alt: "Хүүхэд өнгөт чулуу, модон замаар тэнцвэрээ хадгалан алхаж байна" },
  },
  [PATH_WHEEL_SET]: {
    name: "Тэнцвэрийн зам + Stepping stones + 2 дугуйт суурь",
    summary: "Зам дээр алхахаас гадна 2 дугуйт суурин дээр сууж, хөлөөрөө түлхэн хамт тоглоно.",
    age: "3+",
    tags: ["Тэнцвэр", "Булчин"],
    photo: { id: "qfdemc4ufduiji9pvtdq", alt: "Хүүхэд дугуйт суурьтай модон зам дээр хэвтэж, гараараа түлхэн тоглож байна" },
  },
};

export const getContent = (productId: string): ProductContent | undefined => CONTENT[productId];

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
