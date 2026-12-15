import { orderModel, ORDER_STATUSES } from "../../models/food-order.model";
import { sendOrderConfirmation } from "../../utils/order-mail";
import { closePayment } from "../../utils/order-payment";

const STATUSES: readonly string[] = ORDER_STATUSES;

// Admin-only: only the status of an order can be changed.
export const putOrderById = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body ?? {};

  if (!STATUSES.includes(status)) {
    return res.status(400).json({ message: "Invalid status" });
  }

  try {
    const order = await orderModel.findByIdAndUpdate(
      id,
      { status, updatedAt: new Date() },
      { new: true }
    );
    if (!order) return res.status(404).json({ message: "Order not found" });
    // Settled or canceled by hand: the buyer must not be able to pay it online as well.
    if (status !== "Pending") await closePayment(order);
    if (status === "Paid") await sendOrderConfirmation(order._id);
    return res.status(200).json({ order });
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
};
