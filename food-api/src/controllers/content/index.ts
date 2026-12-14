import { siteContentModel } from "../../models/site-content.model";

const SECTION_RE = /^[a-z][a-zA-Z0-9]{1,40}$/;
const MAX_BYTES = 200_000;
const MAX_STRING = 30_000;
const MAX_ARRAY = 100;
const MAX_DEPTH = 6;

// Only plain text structures: strings, arrays and objects of them.
const isCleanContent = (v: unknown, depth = 0): boolean => {
  if (depth > MAX_DEPTH) return false;
  if (typeof v === "string") return v.length <= MAX_STRING;
  if (Array.isArray(v)) return v.length <= MAX_ARRAY && v.every((x) => isCleanContent(x, depth + 1));
  if (v && typeof v === "object") {
    const entries = Object.entries(v);
    return (
      entries.length <= 60 &&
      entries.every(([k, x]) => /^[a-zA-Z][a-zA-Z0-9]{0,40}$/.test(k) && isCleanContent(x, depth + 1))
    );
  }
  return false;
};

// Public: every edited section, as { section: data }.
export const getContent = async (_req, res) => {
  try {
    const docs = await siteContentModel.find({}).select({ section: 1, data: 1, updatedAt: 1 }).lean();
    const content: Record<string, unknown> = {};
    const updatedAt: Record<string, Date> = {};
    for (const d of docs) {
      content[d.section] = d.data;
      updatedAt[d.section] = d.updatedAt;
    }
    res.set("Cache-Control", "no-store");
    return res.status(200).json({ content, updatedAt });
  } catch (error) {
    console.error("Get content failed:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

export const putContent = async (req, res) => {
  const { section } = req.params;
  if (!SECTION_RE.test(section)) return res.status(400).json({ message: "Invalid section" });
  const data = req.body?.data;
  if (!data || typeof data !== "object" || Array.isArray(data) || !isCleanContent(data)) {
    return res.status(400).json({ message: "Invalid content" });
  }
  if (Buffer.byteLength(JSON.stringify(data)) > MAX_BYTES) return res.status(413).json({ message: "Content too large" });
  try {
    const doc = await siteContentModel.findOneAndUpdate(
      { section },
      { section, data, updatedAt: new Date() },
      { upsert: true, new: true }
    );
    return res.status(200).json({ section: doc.section, updatedAt: doc.updatedAt });
  } catch (error) {
    console.error("Put content failed:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

// Back to the storefront's built-in text.
export const deleteContent = async (req, res) => {
  const { section } = req.params;
  if (!SECTION_RE.test(section)) return res.status(400).json({ message: "Invalid section" });
  try {
    await siteContentModel.deleteOne({ section });
    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error("Delete content failed:", error);
    res.status(500).json({ message: "Server Error" });
  }
};
