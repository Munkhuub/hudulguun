import { Schema, model } from "mongoose";

// Site texts edited in /admin/content. One document per section; the storefront keeps its own
// defaults and only uses what is stored here on top of them.
const siteContentSchema = new Schema({
  section: { type: String, required: true, unique: true },
  data: { type: Schema.Types.Mixed, required: true },
  updatedAt: { type: Date, required: true },
});

export const siteContentModel = model("sitecontent", siteContentSchema);
