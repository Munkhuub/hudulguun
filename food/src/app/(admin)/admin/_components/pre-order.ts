// Same rules as validate-food.ts in the API. Returns a message for the admin, or null if valid.
export const preOrderError = (isPreOrder: boolean, preOrderPrice: string, price: number): string | null => {
  if (!preOrderPrice) return isPreOrder ? "Урьдчилсан захиалгын үнээ оруулна уу" : null;
  const value = Number(preOrderPrice);
  if (!Number.isInteger(value) || value <= 0) return "Үнэ 0-ээс их бүхэл тоо байх ёстой";
  if (value >= price) return "Урьдчилсан захиалгын үнэ үндсэн үнээс бага байх ёстой";
  return null;
};
