// Must match food-api/src/utils/delivery.ts, which computes the fee that is actually charged.
export const DELIVERY_FEE = 9000;

export const COUNTRYSIDE = "Орон нутаг";

export const PICKUP_POINTS = [
  { id: "yarmag", address: "Яармаг, Ханбогд хотхон 402 байр" },
  { id: "zhukov", address: "Жуков, Ромео Жульетта хотхон 46Б байр" },
] as const;

export type DeliveryMethod = "delivery" | "pickup";

export const getDeliveryFee = (method: DeliveryMethod, district: string): number =>
  method === "pickup" || district === COUNTRYSIDE ? 0 : DELIVERY_FEE;
