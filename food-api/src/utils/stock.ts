import { foodModel } from "../models/food.model";
import { orderModel } from "../models/food-order.model";

type Line = { food: unknown; quantity: number };
export type Shortage = { product: string; left: number };

const perProduct = (lines: Line[]) => {
  const totals = new Map<string, number>();
  for (const l of lines) totals.set(String(l.food), (totals.get(String(l.food)) ?? 0) + l.quantity);
  return totals;
};

/** Puts items back on the shelf. Products whose stock is no longer counted are left alone. */
export const returnStock = async (lines: Line[]) => {
  for (const [id, quantity] of perProduct(lines)) {
    await foodModel.updateOne({ _id: id, stock: { $gte: 0 } }, { $inc: { stock: quantity } });
  }
};

/**
 * Takes every line off the shelf, or nothing at all. The check and the decrement are one database
 * operation, so two buyers can't both get the last item. Pre-order products and products whose stock
 * is not counted are always available; only the ids in `taken` were decremented.
 */
export const takeStock = async (lines: Line[]): Promise<{ taken: Set<string>; short: Shortage[] }> => {
  const taken: Line[] = [];
  const short: Shortage[] = [];
  try {
    for (const [id, quantity] of perProduct(lines)) {
      const hit = await foodModel.updateOne(
        { _id: id, isPreOrder: { $ne: true }, stock: { $gte: quantity } },
        { $inc: { stock: -quantity } }
      );
      if (hit.modifiedCount) {
        taken.push({ food: id, quantity });
        continue;
      }
      const product = await foodModel.findById(id).select("stock isPreOrder");
      const counted = product && !product.isPreOrder && typeof product.stock === "number";
      if (!product || counted) short.push({ product: id, left: product?.stock ?? 0 });
    }
  } catch (error) {
    await returnStock(taken);
    throw error;
  }
  if (short.length) {
    await returnStock(taken);
    return { taken: new Set(), short };
  }
  return { taken: new Set(taken.map((l) => String(l.food))), short };
};

/** Returns a canceled order's items to stock. Runs at most once per order, however often it is called. */
export const releaseOrderStock = async (orderId: unknown) => {
  const order = await orderModel.findOneAndUpdate({ _id: orderId, stockHeld: true }, { stockHeld: false });
  if (order) await returnStock(order.foodOrderItems.filter((i) => i.stockTaken));
};

/** Moves a canceled order back to an active status, taking its items from stock again. */
export const reopenOrder = async (order: any, status: string) => {
  const lines: Line[] = order.foodOrderItems.filter((i: any) => !i.preOrder);
  const { taken, short } = await takeStock(lines);
  if (short.length) return { order: null, short };
  const foodOrderItems = order.foodOrderItems.map((i: any) => ({
    ...i.toObject(),
    stockTaken: !i.preOrder && taken.has(String(i.food)),
  }));
  const updated = await orderModel.findOneAndUpdate(
    { _id: order._id, status: "Canceled" },
    { status, foodOrderItems, stockHeld: taken.size > 0, updatedAt: new Date() },
    { new: true }
  );
  // Someone else reopened it a moment ago and took the items already.
  if (!updated) await returnStock(lines.filter((l) => taken.has(String(l.food))));
  return { order: updated ?? (await orderModel.findById(order._id)), short };
};
