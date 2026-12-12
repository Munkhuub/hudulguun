import { PRICE_LIST } from "./product-content";

export type Priced = { price: number; preOrderPrice?: number | null; isPreOrder?: boolean | null };

/**
 * `current` is what the customer pays; `regular` is set only while a pre-order discount is on.
 * Display only: the API computes the charged price with the same rule (food-api/src/utils/price.ts).
 */
export const getPrice = ({ price, preOrderPrice, isPreOrder }: Priced): { current: number; regular: number | null } =>
  isPreOrder && preOrderPrice && preOrderPrice < price
    ? { current: preOrderPrice, regular: price }
    : { current: price, regular: null };

export type HomePrice = { key: string; label: string; price: number };

/** Prices quoted in the homepage text, read from the live products so they can't go out of date. */
export const getHomePrices = (products: unknown): HomePrice[] =>
  PRICE_LIST.map(({ key, ids, label, fallback }) => {
    const list: (Priced & { _id?: string })[] = Array.isArray(products) ? products : [];
    const product = list.find((p) => typeof p?.price === "number" && (ids as readonly string[]).includes(String(p._id)));
    return { key, label, price: product ? getPrice(product).current : fallback };
  });
