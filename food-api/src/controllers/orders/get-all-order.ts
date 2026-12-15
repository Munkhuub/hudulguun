import { orderModel } from "../../models/food-order.model";
import { retryConfirmations } from "../../utils/order-mail";
import { syncRecentPayments } from "../../utils/order-payment";

export const getAllOrder = async (req, res) => {
  try {
    await syncRecentPayments().catch((e) => console.error("Payment sync failed:", e?.message ?? e));
    await retryConfirmations().catch((e) => console.error("Order email retry failed:", e?.message ?? e));
    const order = await orderModel
      .find({})
      .populate("foodOrderItems.food")
      .populate("user", "-password")
      .sort({ createdAt: -1 });
    return res.status(200).json({ order });
  } catch (error) {
    res.status(500).json({ message: "Server Error", error });
  }
};
