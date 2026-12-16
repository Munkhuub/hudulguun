import { Schema, model } from "mongoose";

export const ORDER_STATUSES = ["Pending", "Paid", "Shipped", "Delivered", "Canceled"] as const;

const OrderItemSchema = new Schema(
  {
    food: { type: Schema.Types.ObjectId, ref: "food", required: true },
    quantity: { type: Number, required: true, min: 1 },
    variant: { type: String, default: "" },
    // Unit price at the time of ordering (server-computed), so later price changes
    // don't rewrite history.
    price: { type: Number },
    // Ordered while the product was on pre-order.
    preOrder: { type: Boolean, default: false },
    // This line was taken off the counted stock.
    stockTaken: { type: Boolean, default: false },
  },
  { _id: false }
);

const orderSchema = new Schema({
  // Optional: guests can order without an account.
  user: { type: Schema.Types.ObjectId, ref: "user", required: false },
  orderNumber: { type: String },
  idempotencyKey: { type: String },
  customerName: { type: String, default: "" },
  phone: { type: String, default: "" },
  // Email of a logged-in buyer; the confirmation goes here. Empty for guests.
  email: { type: String, default: "" },
  deliveryMethod: { type: String, enum: ["delivery", "pickup"], default: "delivery" },
  // Included in totalPrice.
  deliveryFee: { type: Number, default: 0 },
  district: { type: String, default: "" },
  // For pickup orders this holds the pickup point.
  shippingAddress: { type: String, required: false },
  note: { type: String, default: "" },
  paymentMethod: { type: String, default: "bank_transfer" }, // or "online" (Wire)
  // Secret link for the buyer (guests have no account) to see and pay the order.
  payToken: { type: String },
  paymentIntentId: { type: String },
  paymentAttempt: { type: Number, default: 0 },
  checkoutUrl: { type: String, default: "" },
  // Set only when Wire confirms the payment.
  paidAt: { type: Date },
  confirmationClaimedAt: { type: Date },
  confirmationSentAt: { type: Date },
  totalPrice: { type: Number, required: true },
  foodOrderItems: { type: [OrderItemSchema], default: [], required: true },
  // True while the items with stockTaken are off the shelf; false again once they were returned.
  stockHeld: { type: Boolean, default: false },
  status: { type: String, enum: ORDER_STATUSES, default: "Pending" },
  createdAt: { type: Date, required: true },
  updatedAt: { type: Date, required: true },
});

orderSchema.index({ createdAt: -1 });
orderSchema.index({ phone: 1 });
orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ orderNumber: 1 }, { unique: true, sparse: true });
orderSchema.index({ idempotencyKey: 1 }, { unique: true, sparse: true });
orderSchema.index({ payToken: 1 }, { unique: true, sparse: true });
orderSchema.index({ paymentIntentId: 1 }, { sparse: true });

export const orderModel = model("order", orderSchema);
