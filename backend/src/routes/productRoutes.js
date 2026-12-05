import express from "express";
import { randomUUID } from "node:crypto";
import { mkdir } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import multer from "multer";
import {
  createProduct,
  deleteProduct,
  getAdminProducts,
  getProductByHandle,
  getProducts,
  updateProduct,
} from "../controller/productController.js";
import {
  requireAdmin,
  requireTrustedOrigin,
} from "../middleware/adminAuth.js";

const router = express.Router();
const uploadsDirectory = fileURLToPath(
  new URL("../../uploads", import.meta.url),
);

class UploadValidationError extends Error {}

const storage = multer.diskStorage({
  destination(req, file, callback) {
    const folder = file.fieldname === "coverImage" ? "covers" : "ebooks";
    const destination = path.join(uploadsDirectory, folder);
    mkdir(destination, { recursive: true }, (error) =>
      callback(error, destination),
    );
  },
  filename(req, file, callback) {
    callback(null, `${randomUUID()}${path.extname(file.originalname).toLowerCase()}`);
  },
});

const fileFilter = (req, file, callback) => {
  const extension = path.extname(file.originalname).toLowerCase();
  const fileTypes =
    file.fieldname === "coverImage"
      ? {
          extensions: [".jpg", ".jpeg", ".png", ".webp"],
          mimeTypes: ["image/jpeg", "image/png", "image/webp"],
        }
      : {
          extensions: [".pdf", ".epub"],
          mimeTypes: [
            "application/pdf",
            "application/epub+zip",
            "application/zip",
            "application/octet-stream",
          ],
        };

  if (
    !fileTypes.extensions.includes(extension) ||
    (file.mimetype && !fileTypes.mimeTypes.includes(file.mimetype))
  ) {
    const expectedTypes =
      file.fieldname === "coverImage"
        ? "JPG, PNG, or WebP"
        : "PDF or EPUB";
    return callback(
      new UploadValidationError(`Upload a valid ${expectedTypes} file.`),
    );
  }

  return callback(null, true);
};

const uploadProductFiles = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024,
    files: 2,
    fields: 20,
    parts: 24,
  },
}).fields([
  { name: "coverImage", maxCount: 1 },
  { name: "ebookFile", maxCount: 1 },
]);

const parseProductFiles = (req, res, next) => {
  uploadProductFiles(req, res, (error) => {
    if (!error) return next();

    if (error instanceof UploadValidationError) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    if (error instanceof multer.MulterError) {
      const tooLarge = error.code === "LIMIT_FILE_SIZE";
      return res.status(tooLarge ? 413 : 400).json({
        success: false,
        message: tooLarge
          ? "Uploaded files must not exceed 50 MB"
          : "Invalid upload fields",
      });
    }

    console.error("Error processing product uploads:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to process uploaded files",
    });
  });
};

router.post(
  "/",
  requireTrustedOrigin,
  requireAdmin,
  parseProductFiles,
  createProduct,
);
router.get("/admin", requireAdmin, getAdminProducts);
router.get("/", getProducts);
router.put(
  "/:id",
  requireTrustedOrigin,
  requireAdmin,
  parseProductFiles,
  updateProduct,
);
router.delete("/:id", requireTrustedOrigin, requireAdmin, deleteProduct);
router.get("/:handle", getProductByHandle);

export default router;
