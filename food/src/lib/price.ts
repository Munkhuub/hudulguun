export type Priced = { price: number; preOrderPrice?: number | null; isPreOrder?: boolean | null };

/**
 * `current` is what the customer pays; `regular` is set only while a pre-order discount is on.
 * Display only: the API computes the charged price with the same rule (food-api/src/utils/price.ts).
 */
export const getPrice = ({ price, preOrderPrice, isPreOrder }: Priced): { current: number; regular: number | null } =>
  isPreOrder && preOrderPrice && preOrderPrice < price
    ? { current: preOrderPrice, regular: price }
    : { current: price, regular: null };

/** The sensory mat's active pre-order offer (cheapest one), used in the homepage copy. */
export const findMatOffer = (products: unknown): { current: number; regular: number } | null => {
  if (!Array.isArray(products)) return null;
  let best: { current: number; regular: number } | null = null;
  for (const p of products) {
    if (!/матт/i.test(String(p?.foodName ?? "")) || typeof p?.price !== "number") continue;
    const { current, regular } = getPrice(p);
    if (regular !== null && (!best || current < best.current)) best = { current, regular };
  }
  return best;
};
