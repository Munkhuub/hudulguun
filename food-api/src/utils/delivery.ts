// Must match food/src/lib/delivery.ts (the shop only displays these; the API charges them).
export const DELIVERY_FEE = 9000;

// Outside Ulaanbaatar the fee is agreed with the customer, so none is added automatically.
export const COUNTRYSIDE = "Орон нутаг";

export const PICKUP_POINTS: Record<string, string> = {
  yarmag: "Яармаг, Ханбогд хотхон 402 байр",
  zhukov: "Жуков, Ромео Жульетта хотхон 46Б байр",
};

export const deliveryFee = (method: "delivery" | "pickup", district: string): number =>
  method === "pickup" || district === COUNTRYSIDE ? 0 : DELIVERY_FEE;
