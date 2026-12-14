import { Types, isValidObjectId } from "mongoose";
import { foodModel } from "../../models/food.model";
import { reviewModel } from "../../models/review.model";
import { parseProductIds, validateReview } from "./validate-review";

const PUBLIC_LIMIT = 50;
const ADMIN_LIMIT = 200;

// Public: approved comments for one product (or a group of ids), newest first.
export const getReviews = async (req, res) => {
  const ids = parseProductIds(req.query.product);
  if (!ids) return res.status(400).json({ message: "Invalid product" });
  try {
    const match = { product: { $in: ids.map((id) => new Types.ObjectId(id)) }, status: "approved" as const };
    const [reviews, [stats]] = await Promise.all([
      reviewModel
        .find(match)
        .sort({ createdAt: -1 })
        .limit(PUBLIC_LIMIT)
        .select({ name: 1, text: 1, rating: 1, createdAt: 1 })
        .lean(),
      reviewModel.aggregate([
        { $match: match },
        { $group: { _id: null, count: { $sum: 1 }, rated: { $sum: { $cond: [{ $gt: ["$rating", 0] }, 1, 0] } }, average: { $avg: "$rating" } } },
      ]),
    ]);
    res.set("Cache-Control", "no-store");
    return res.status(200).json({
      reviews,
      count: stats?.count ?? 0,
      ratingCount: stats?.rated ?? 0,
      average: stats?.average ? Math.round(stats.average * 10) / 10 : null,
    });
  } catch (error) {
    console.error("Get reviews failed:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

// Public: anyone can leave a comment; it is saved as pending until an admin approves it.
export const createReview = async (req, res) => {
  // Hidden "website" field: people never fill it, simple bots do. Pretend it worked.
  if (req.body && typeof req.body === "object" && String(req.body.website ?? "").trim()) {
    return res.status(201).json({ ok: true });
  }
  const result = validateReview(req.body);
  if ("error" in result) return res.status(400).json({ message: result.error });

  try {
    const exists = await foodModel.exists({ _id: result.data.product });
    if (!exists) return res.status(404).json({ message: "Product not found" });
    const now = new Date();
    await reviewModel.create({ ...result.data, status: "pending", createdAt: now, updatedAt: now });
    return res.status(201).json({ ok: true });
  } catch (error) {
    console.error("Create review failed:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

// Admin: comments by status (default: waiting for approval), with the product name.
export const getAllReviews = async (req, res) => {
  const status = req.query.status === "approved" ? "approved" : "pending";
  try {
    const [reviews, pending] = await Promise.all([
      reviewModel
        .find({ status })
        .sort({ createdAt: -1 })
        .limit(ADMIN_LIMIT)
        .populate("product", "foodName")
        .lean(),
      reviewModel.countDocuments({ status: "pending" }),
    ]);
    return res.status(200).json({ reviews, pending });
  } catch (error) {
    console.error("Get all reviews failed:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

export const updateReview = async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) return res.status(400).json({ message: "Invalid id" });
  const status = req.body?.status;
  if (status !== "approved" && status !== "pending") return res.status(400).json({ message: "Invalid status" });
  try {
    const review = await reviewModel.findByIdAndUpdate(id, { status, updatedAt: new Date() }, { new: true });
    if (!review) return res.status(404).json({ message: "Review not found" });
    return res.status(200).json({ review });
  } catch (error) {
    console.error("Update review failed:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

export const deleteReview = async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) return res.status(400).json({ message: "Invalid id" });
  try {
    const review = await reviewModel.findByIdAndDelete(id);
    if (!review) return res.status(404).json({ message: "Review not found" });
    return res.status(200).json({ review });
  } catch (error) {
    console.error("Delete review failed:", error);
    res.status(500).json({ message: "Server Error" });
  }
};
