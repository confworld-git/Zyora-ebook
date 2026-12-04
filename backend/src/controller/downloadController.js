import Checkout from "../models/order.js";
import crypto from "node:crypto";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadsPath = path.resolve(__dirname, "../../uploads");

export const downloadEbook = async (req, res) => {
  try {
    const { token, index } = req.params;

    if (!/^[a-f0-9]{64}$/i.test(token)) {
      return res.status(400).json({
        success: false,
        message: "Invalid download link",
      });
    }

    const itemIndex = Number(index);

    if (!Number.isInteger(itemIndex) || itemIndex < 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid ebook",
      });
    }

    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

    // Check paid order and valid token
    const order = await Checkout.findOne({
      downloadTokenHash: tokenHash,
      paymentStatus: "paid",
      downloadTokenExpiresAt: { $gt: new Date() },
    });

    if (!order) {
      return res.status(403).json({
        success: false,
        message: "Download link expired or invalid",
      });
    }

    const item = order.items[itemIndex];

    if (!item || !item.fileKey) {
      return res.status(404).json({
        success: false,
        message: "Ebook not found",
      });
    }

    // Resolve private PDF path
    const filePath = path.resolve(
      uploadsPath,
      "ebooks",
      path.basename(item.fileKey),
    );

    console.log({
      fileKey: item.fileKey,
      uploadsPath,
      filePath,
      exists: fs.existsSync(filePath),
    });

    // Prevent directory traversal
    if (!filePath.startsWith(uploadsPath + path.sep)) {
      return res.status(403).json({
        success: false,
        message: "Invalid file path",
      });
    }

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: "Ebook file not found",
      });
    }

    // Atomically enforce maximum 5 downloads per order
    const updatedOrder = await Checkout.findOneAndUpdate(
      {
        _id: order._id,
        downloadTokenHash: tokenHash,
        paymentStatus: "paid",
        downloadTokenExpiresAt: { $gt: new Date() },
        downloadCount: { $lt: 1 },
      },
      {
        $inc: { downloadCount: 1 },
      },
      { new: true },
    );

    if (!updatedOrder) {
      return res.status(403).json({
        success: false,
        message: "Download limit reached",
      });
    }

    const filename = item.title.replace(/[^\w\s.-]/g, "").trim() + ".pdf";

    return res.download(filePath, filename);
  } catch (error) {
    console.error("Download Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to download ebook",
    });
  }
};
