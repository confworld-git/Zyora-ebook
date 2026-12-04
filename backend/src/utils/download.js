import crypto from "node:crypto";

export const generateDownloadLinks = async (order) => {
  // Generate secure random token
  const token = crypto.randomBytes(32).toString("hex");

  // Hash token before saving
  order.downloadTokenHash = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  // Link valid for 24 hours
  order.downloadTokenExpiresAt = new Date(
    Date.now() + 24 * 60 * 60 * 1000
  );

  order.downloadCount = 0;

  await order.save();

  // Generate one link per purchased ebook
  return order.items.map((item, index) => ({
    title: item.title,
    url: `${process.env.BACKEND_URL}/api/order/download/${token}/${index}`,
  }));
};