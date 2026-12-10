import { isValidObjectId } from "mongoose";
import { bannerModel } from "../../models/banner.model";
import { validateBanner } from "./validate-banner";

const MAX_BANNERS = 20;

// Public: the one banner shown in the homepage hero (newest active, if several slipped through).
export const getActiveBanners = async (_req, res) => {
  try {
    const banners = await bannerModel.find({ isActive: true }).sort({ updatedAt: -1 }).limit(1).lean();
    return res.status(200).json({ banners });
  } catch (error) {
    console.error("Get banners failed:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

// Only one banner is live at a time: showing one hides the rest.
const hideOthers = (id: unknown) => bannerModel.updateMany({ _id: { $ne: id }, isActive: true }, { isActive: false });

// Admin: every banner, including hidden ones.
export const getAllBanners = async (_req, res) => {
  try {
    const banners = await bannerModel.find({}).sort({ isActive: -1, updatedAt: -1 }).lean();
    return res.status(200).json({ banners });
  } catch (error) {
    console.error("Get all banners failed:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

export const createBanner = async (req, res) => {
  const result = validateBanner(req.body);
  if ("error" in result) return res.status(400).json({ message: result.error });

  try {
    const count = await bannerModel.countDocuments();
    if (count >= MAX_BANNERS) {
      return res.status(409).json({ message: `At most ${MAX_BANNERS} banners` });
    }
    const now = new Date();
    const banner = await bannerModel.create({ ...result.data, createdAt: now, updatedAt: now });
    if (banner.isActive) await hideOthers(banner._id);
    return res.status(201).json({ banner });
  } catch (error) {
    console.error("Create banner failed:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

export const updateBanner = async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) return res.status(400).json({ message: "Invalid id" });

  const result = validateBanner(req.body, true);
  if ("error" in result) return res.status(400).json({ message: result.error });

  try {
    const banner = await bannerModel.findByIdAndUpdate(
      id,
      { ...result.data, updatedAt: new Date() },
      { new: true }
    );
    if (!banner) return res.status(404).json({ message: "Banner not found" });
    if (banner.isActive) await hideOthers(banner._id);
    return res.status(200).json({ banner });
  } catch (error) {
    console.error("Update banner failed:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

export const deleteBanner = async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) return res.status(400).json({ message: "Invalid id" });

  try {
    const banner = await bannerModel.findByIdAndDelete(id);
    if (!banner) return res.status(404).json({ message: "Banner not found" });
    return res.status(200).json({ banner });
  } catch (error) {
    console.error("Delete banner failed:", error);
    res.status(500).json({ message: "Server Error" });
  }
};
