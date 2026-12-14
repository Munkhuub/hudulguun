import { Schema, model } from "mongoose";

// Customer comments on a product. New ones wait for an admin before they are shown.
const reviewSchema = new Schema({
  product: { type: Schema.Types.ObjectId, ref: "food", required: true },
  name: { type: String, required: true },
  text: { type: String, required: true },
  // 1–5 stars. Required for new comments (checked in validate-review.ts).
  rating: { type: Number, min: 1, max: 5 },
  status: { type: String, enum: ["pending", "approved"], default: "pending" },
  createdAt: { type: Date, required: true },
  updatedAt: { type: Date, required: true },
});

reviewSchema.index({ product: 1, status: 1, createdAt: -1 });
reviewSchema.index({ status: 1, createdAt: -1 });

export const reviewModel = model("review", reviewSchema);
