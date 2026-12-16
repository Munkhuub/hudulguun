import { orderModel } from "../../models/food-order.model";
import { releaseOrderStock } from "../../utils/stock";

export const deleteOrderById = async (req, res) => {
  const { id } = req.params;
  try {
    // Items that never left the shop go back on the shelf.
    const open = await orderModel.exists({ _id: id, status: { $in: ["Pending", "Paid"] } });
    if (open) await releaseOrderStock(id);
    const order = await orderModel.findByIdAndDelete(id);
    return res.status(200).json({ order });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};
