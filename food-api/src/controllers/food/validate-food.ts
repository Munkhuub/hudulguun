import { isValidObjectId } from "mongoose";

export type FoodInput = {
  foodName: string;
  price: number;
  preOrderPrice: number | null;
  isPreOrder: boolean;
  image: string;
  ingredients: string;
  category: string;
  variants: string[];
};

// Returns the cleaned product fields, or an error message for a 400 response.
export const validateFood = (body: any): { data: FoodInput } | { error: string } => {
  const foodName = String(body?.foodName ?? "").trim();
  const ingredients = String(body?.ingredients ?? "").trim();
  const image = String(body?.image ?? "").trim();
  const category = String(body?.category ?? "");
  const price = Number(body?.price);
  const isPreOrder = body?.isPreOrder === true;
  const rawPreOrder = body?.preOrderPrice;
  const preOrderPrice = rawPreOrder === undefined || rawPreOrder === null || rawPreOrder === "" ? null : Number(rawPreOrder);

  const rawVariants = Array.isArray(body?.variants) ? body.variants : [];
  const variants = [...new Set(rawVariants.map((v: unknown) => String(v ?? "").trim()).filter(Boolean))] as string[];

  if (!foodName) return { error: "Name is required" };
  if (variants.length > 20 || variants.some((v) => v.length > 60)) return { error: "Invalid variants" };
  if (!Number.isInteger(price) || price <= 0) return { error: "Price must be a positive whole number" };
  if (preOrderPrice !== null && (!Number.isInteger(preOrderPrice) || preOrderPrice <= 0 || preOrderPrice >= price)) {
    return { error: "Pre-order price must be a positive whole number below the price" };
  }
  if (isPreOrder && preOrderPrice === null) return { error: "Pre-order price is required" };
  if (!/^https?:\/\//.test(image)) return { error: "Image URL is required" };
  if (!isValidObjectId(category)) return { error: "Invalid category" };

  return { data: { foodName, price, preOrderPrice, isPreOrder, image, ingredients, category, variants } };
};
