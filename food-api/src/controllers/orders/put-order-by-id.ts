import { orderModel, ORDER_STATUSES } from "../../models/food-order.model";
import { sendOrderConfirmation } from "../../utils/order-mail";
import { closePayment } from "../../utils/order-payment";
import { releaseOrderStock, reopenOrder } from "../../utils/stock";

const STATUSES: readonly string[] = ORDER_STATUSES;

// Admin-only: only the status of an order can be changed.
export const putOrderById = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body ?? {};

  if (!STATUSES.includes(status)) {
    return res.status(400).json({ message: "Invalid status" });
  }

  try {
    const before = await orderModel.findById(id);
    if (!before) return res.status(404).json({ message: "Order not found" });

    let order;
    if (before.status === "Canceled" && status !== "Canceled") {
      const reopened = await reopenOrder(before, status);
      if (reopened.short.length) return res.status(409).json({ message: "Out of stock", short: reopened.short });
      order = reopened.order;
    } else {
      order = await orderModel.findByIdAndUpdate(id, { status, updatedAt: new Date() }, { new: true });
    }
    if (!order) return res.status(404).json({ message: "Order not found" });
    if (status === "Canceled") await releaseOrderStock(order._id);
    // Settled or canceled by hand: the buyer must not be able to pay it online as well.
    if (status !== "Pending") await closePayment(order);
    if (status === "Paid") await sendOrderConfirmation(order._id);
    return res.status(200).json({ order });
  } catch (error) {
    console.error("Update order failed:", error);
    res.status(500).json({ message: "Server Error" });
  }
};
