import { Schema, model } from "mongoose";

// Customer comments on a product. New ones wait for an admin before they are shown.
const reviewSchema = new Schema({
  product: { type: Schema.Types.ObjectId, ref: "food", required: true },
  name: { type: String, required: true },
  text: { type: String, required: true },
  status: { type: String, enum: ["pending", "approved"], default: "pending" },
  createdAt: { type: Date, required: true },
  updatedAt: { type: Date, required: true },
});

reviewSchema.index({ product: 1, status: 1, createdAt: -1 });
reviewSchema.index({ status: 1, createdAt: -1 });

export const reviewModel = model("review", reviewSchema);
