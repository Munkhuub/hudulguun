export type Stocked = { stock?: number | null; isPreOrder?: boolean | null };

/** Pieces left, or null when there is no limit (stock not counted, or pre-order). */
export const stockLeft = ({ stock, isPreOrder }: Stocked): number | null =>
  isPreOrder || typeof stock !== "number" ? null : Math.max(0, stock);

export const isSoldOut = (p: Stocked) => stockLeft(p) === 0;

/** From this many pieces down the label turns orange. */
export const LOW_STOCK = 3;
