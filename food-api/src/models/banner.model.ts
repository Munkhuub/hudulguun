import { Schema, model } from "mongoose";

// Homepage hero banners, managed from /admin/banners.
const bannerSchema = new Schema({
  // Wide image for tablet/desktop (recommended 1920×800).
  image: { type: String, required: true },
  // Optional portrait/square crop for phones (recommended 1080×1350). Falls back to `image`.
  mobileImage: { type: String, default: "" },
  // Image description for screen readers / SEO (not shown — the hero is image-only).
  alt: { type: String, default: "" },
  // Whole banner links here: relative path ("/#products"), anchor ("#faq") or https URL. Empty = not clickable.
  link: { type: String, default: "" },
  // Only one banner is active at a time (enforced in the controller).
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, required: true },
  updatedAt: { type: Date, required: true },
});

bannerSchema.index({ isActive: 1, updatedAt: -1 });

export const bannerModel = model("banner", bannerSchema);
