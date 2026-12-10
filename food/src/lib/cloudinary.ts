import axios from "axios";

// Unsigned upload preset (same one the product forms use).
const UPLOAD_PRESET = "foodWebApp";
const CLOUD_NAME = "dpbmpprw5";

export const MAX_UPLOAD_MB = 10; // Cloudinary free-plan image limit

/** Uploads an image file straight from the browser; resolves to its https URL. */
export const uploadImageToCloudinary = async (file: File): Promise<string> => {
  if (!file.type.startsWith("image/")) throw new Error("not-image");
  if (file.size > MAX_UPLOAD_MB * 1024 * 1024) throw new Error("too-large");

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", UPLOAD_PRESET);

  const { data } = await axios.post(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, formData);
  const url: string | undefined = data?.secure_url || data?.url;
  if (!url) throw new Error("no-url");
  return url.replace(/^http:\/\//, "https://");
};
