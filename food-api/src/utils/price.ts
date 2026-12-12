type Priced = { price: number; preOrderPrice?: number | null; isPreOrder?: boolean | null };

// What the customer pays for one unit. Must match food/src/lib/price.ts.
export const effectivePrice = ({ price, preOrderPrice, isPreOrder }: Priced): number =>
  isPreOrder && preOrderPrice && preOrderPrice < price ? preOrderPrice : price;
