import { unlink } from "node:fs/promises";
import mongoose from "mongoose";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Product from "../models/product.js";

const uploadsDirectory = fileURLToPath(new URL("../../uploads/", import.meta.url));

const normalizeList = (value) => {
  const items = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split(",")
      : [];

  return items
    .filter((item) => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
};

const removeProductFiles = async (product) => {
  const filePaths = [];
  if (
    typeof product.fileKey === "string" &&
    product.fileKey.startsWith("ebooks/")
  ) {
    filePaths.push(path.resolve(uploadsDirectory, product.fileKey));
  }
  if (
    typeof product.coverImage === "string" &&
    product.coverImage.startsWith("/uploads/covers/")
  ) {
    filePaths.push(
      path.resolve(uploadsDirectory, product.coverImage.slice("/uploads/".length)),
    );
  }

  await Promise.all(
    [...new Set(filePaths)].map(async (filePath) => {
      const relativePath = path.relative(uploadsDirectory, filePath);
      if (relativePath.startsWith("..") || path.isAbsolute(relativePath)) {
        throw new Error("Product upload path is outside the uploads directory.");
      }

      try {
        await unlink(filePath);
      } catch (error) {
        if (error.code !== "ENOENT") throw error;
      }
    }),
  );
};

const removeUploadedFiles = async (files) => {
  await Promise.all(
    files.map(async (file) => {
      try {
        await unlink(file.path);
      } catch (error) {
        if (error.code !== "ENOENT") throw error;
      }
    }),
  );
};

export const createProduct = async (req, res) => {
  const body =
    req.body && typeof req.body === "object" ? req.body : {};
  const uploadedFiles = Object.values(req.files || {}).flat();
  const coverFile = req.files?.coverImage?.[0];
  const ebookFile = req.files?.ebookFile?.[0];

  try {
    const { title, handle, author, price, compareAtPrice } = body;

    if (
      ![title, handle, author].every(
        (value) => typeof value === "string" && value.trim(),
      )
    ) {
      await removeUploadedFiles(uploadedFiles);
      return res.status(400).json({
        success: false,
        message: "Title, handle, and author are required",
      });
    }

    const normalizedHandle = handle
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "");
    const numericPrice = Number(price);

    if (
      !normalizedHandle ||
      price === null ||
      price === undefined ||
      price === "" ||
      !Number.isFinite(numericPrice) ||
      numericPrice < 0
    ) {
      await removeUploadedFiles(uploadedFiles);
      return res.status(400).json({
        success: false,
        message: "A valid handle and non-negative price are required",
      });
    }

    if (!ebookFile) {
      await removeUploadedFiles(uploadedFiles);
      return res.status(400).json({
        success: false,
        message: "Upload the ebook file before submitting",
      });
    }

    if (coverFile && coverFile.size > 10 * 1024 * 1024) {
      await removeUploadedFiles(uploadedFiles);
      return res.status(413).json({
        success: false,
        message: "Cover images must not exceed 10 MB",
      });
    }

    let numericCompareAtPrice = null;
    if (
      compareAtPrice !== null &&
      compareAtPrice !== undefined &&
      compareAtPrice !== ""
    ) {
      numericCompareAtPrice = Number(compareAtPrice);
      if (!Number.isFinite(numericCompareAtPrice) || numericCompareAtPrice < 0) {
        await removeUploadedFiles(uploadedFiles);
        return res.status(400).json({
          success: false,
          message: "Compare-at price must be a non-negative number",
        });
      }
    }

    const existingProduct = await Product.findOne({
      handle: normalizedHandle,
    })
      .select("_id")
      .lean();

    if (existingProduct) {
      await removeUploadedFiles(uploadedFiles);
      return res.status(409).json({
        success: false,
        message: "A product with this handle already exists",
      });
    }

    const coverImage = coverFile
      ? `/uploads/covers/${coverFile.filename}`
      : typeof body.coverImage === "string"
        ? body.coverImage.trim()
        : "";
    const imageAlt =
      typeof body.imageAlt === "string" && body.imageAlt.trim()
        ? body.imageAlt.trim()
        : title.trim();
    const images = coverImage
      ? [
          {
            url: coverImage,
            altText: imageAlt,
            position: 1,
          },
        ]
      : [];
    const firstVariant = Array.isArray(body.variants)
      ? body.variants[0]
      : null;

    const product = await Product.create({
      handle: normalizedHandle,
      title: title.trim(),
      descriptionHtml:
        typeof body.descriptionHtml === "string" ? body.descriptionHtml : "",
      author: author.trim(),
      productType:
        typeof body.productType === "string" && body.productType.trim()
          ? body.productType.trim()
          : "Digital Book",
      category: typeof body.category === "string" ? body.category.trim() : "",
      tags: normalizeList(body.tags),
      genres: normalizeList(body.genres),
      language: typeof body.language === "string" ? body.language.trim() : "",
      audience: normalizeList(body.audience),
      status: body.status === "active" ? "active" : "draft",
      published:
        body.published === true ||
        body.published === "true" ||
        body.published === "on",
      seoTitle: typeof body.seoTitle === "string" ? body.seoTitle.trim() : "",
      seoDescription:
        typeof body.seoDescription === "string"
          ? body.seoDescription.trim()
          : "",
      variants: [
        {
          title:
            typeof firstVariant?.title === "string" && firstVariant.title.trim()
              ? firstVariant.title.trim()
              : "Default Title",
          sku:
            typeof body.sku === "string"
              ? body.sku.trim()
              : typeof firstVariant?.sku === "string"
                ? firstVariant.sku.trim()
                : "",
          price: numericPrice,
          compareAtPrice: numericCompareAtPrice,
        },
      ],
      images,
      price: numericPrice,
      compareAtPrice: numericCompareAtPrice,
      coverImage,
      fileKey: `ebooks/${ebookFile.filename}`,
    });

    return res.status(201).json({
      success: true,
      message: "eBook added successfully",
      data: product,
    });
  } catch (error) {
    try {
      await removeUploadedFiles(uploadedFiles);
    } catch (cleanupError) {
      console.error("Error removing product upload after failure:", cleanupError);
    }

    console.error("Error creating product:", error);
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }
    return res.status(500).json({
      success: false,
      message: "Failed to add eBook",
    });
  }
};

export const getProducts = async (req, res) => {
  try {
    const products = await Product.find({
      status: "active",
      published: true,
    })
      .sort({ title: 1 })
      .lean();
    return res.status(200).json({
      success: true,
      data: products,
    });
  } catch (error) {
    console.error("Error fetching products:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch products",
    });
  }
};

export const getAdminProducts = async (req, res) => {
  try {
    const products = await Product.find().sort({ title: 1 }).lean();
    return res.status(200).json({
      success: true,
      data: products,
    });
  } catch (error) {
    console.error("Error fetching admin product list:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch products",
    });
  }
};

export const getProductByHandle = async (req, res) => {
  try {
    const product = await Product.findOne({
      handle: req.params.handle,
      status: "active",
      published: true,
    }).lean();

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    console.error("Error fetching product:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch product",
    });
  }
};

export const updateProduct = async (req, res) => {
  const body =
    req.body && typeof req.body === "object" ? req.body : {};
  const uploadedFiles = Object.values(req.files || {}).flat();
  const coverFile = req.files?.coverImage?.[0];
  const ebookFile = req.files?.ebookFile?.[0];

  if (!mongoose.isValidObjectId(req.params.id)) {
    await removeUploadedFiles(uploadedFiles);
    return res.status(400).json({
      success: false,
      message: "Invalid product ID",
    });
  }

  const { title, handle, author, category, price, compareAtPrice } = body;
  const normalizedHandle =
    typeof handle === "string"
      ? handle
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9-]+/g, "-")
          .replace(/^-+|-+$/g, "")
      : "";
  const numericPrice = Number(price);
  let numericCompareAtPrice = null;
  if (compareAtPrice !== null && compareAtPrice !== undefined && compareAtPrice !== "") {
    numericCompareAtPrice = Number(compareAtPrice);
  }
  const status = body.status;
  const published =
    body.published === true ||
    body.published === "true" ||
    body.published === "on";

  if (
    typeof title !== "string" ||
    !title.trim() ||
    !normalizedHandle ||
    typeof author !== "string" ||
    !author.trim() ||
    typeof category !== "string" ||
    typeof body.descriptionHtml !== "string" ||
    !Number.isFinite(numericPrice) ||
    numericPrice < 0 ||
    (numericCompareAtPrice !== null &&
      (!Number.isFinite(numericCompareAtPrice) || numericCompareAtPrice < 0)) ||
    !["active", "draft"].includes(status) ||
    typeof body.published !== "string"
  ) {
    await removeUploadedFiles(uploadedFiles);
    return res.status(400).json({
      success: false,
      message: "Complete all required product fields with valid values",
    });
  }

  if (coverFile && coverFile.size > 10 * 1024 * 1024) {
    await removeUploadedFiles(uploadedFiles);
    return res.status(413).json({
      success: false,
      message: "Cover images must not exceed 10 MB",
    });
  }

  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      await removeUploadedFiles(uploadedFiles);
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const duplicateHandle = await Product.findOne({
      handle: normalizedHandle,
      _id: { $ne: product._id },
    })
      .select("_id")
      .lean();

    if (duplicateHandle) {
      await removeUploadedFiles(uploadedFiles);
      return res.status(409).json({
        success: false,
        message: "A product with this handle already exists",
      });
    }

    const previousFiles = {
      fileKey: ebookFile ? product.fileKey : null,
      coverImage: coverFile
        ? product.coverImage || product.images?.find((image) => image.url)?.url
        : null,
    };
    const coverImage = coverFile
      ? `/uploads/covers/${coverFile.filename}`
      : product.coverImage || product.images?.find((image) => image.url)?.url || "";
    const imageAlt =
      typeof body.imageAlt === "string" && body.imageAlt.trim()
        ? body.imageAlt.trim()
        : title.trim();
    const images = Array.isArray(product.images)
      ? product.images.map((image) =>
          typeof image.toObject === "function" ? image.toObject() : { ...image },
        )
      : [];
    if (coverFile) {
      images.splice(0, images.length, {
        url: coverImage,
        altText: imageAlt,
        position: 1,
      });
    } else if (images.length > 0) {
      const imageIndex = images.findIndex((image) => image.url === coverImage);
      if (imageIndex >= 0) {
        images[imageIndex] = { ...images[imageIndex], altText: imageAlt };
      }
    }

    const existingVariant = product.variants?.[0];
    product.set({
      handle: normalizedHandle,
      title: title.trim(),
      descriptionHtml: body.descriptionHtml,
      author: author.trim(),
      productType:
        typeof body.productType === "string" && body.productType.trim()
          ? body.productType.trim()
          : "Digital Book",
      category: category.trim(),
      tags: normalizeList(body.tags),
      genres: normalizeList(body.genres),
      language: typeof body.language === "string" ? body.language.trim() : "",
      status,
      published,
      seoTitle: typeof body.seoTitle === "string" ? body.seoTitle.trim() : "",
      seoDescription:
        typeof body.seoDescription === "string"
          ? body.seoDescription.trim()
          : "",
      variants: [
        {
          title: existingVariant?.title || "Default Title",
          sku:
            typeof body.sku === "string"
              ? body.sku.trim()
              : existingVariant?.sku || "",
          price: numericPrice,
          compareAtPrice: numericCompareAtPrice,
        },
      ],
      images,
      price: numericPrice,
      compareAtPrice: numericCompareAtPrice,
      coverImage,
      fileKey: ebookFile
        ? `ebooks/${ebookFile.filename}`
        : product.fileKey,
    });
    await product.save();

    let message = "Product updated successfully";
    if (coverFile || ebookFile) {
      try {
        await removeProductFiles(previousFiles);
      } catch (error) {
        console.error("Product updated, but old upload cleanup failed:", error);
        message = "Product updated, but one or more old files could not be removed";
      }
    }

    return res.status(200).json({
      success: true,
      message,
      data: product,
    });
  } catch (error) {
    try {
      await removeUploadedFiles(uploadedFiles);
    } catch (cleanupError) {
      console.error("Error removing product upload after update failure:", cleanupError);
    }

    console.error("Error updating product:", error);
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }
    return res.status(500).json({
      success: false,
      message: "Failed to update product",
    });
  }
};

export const deleteProduct = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid product ID",
    });
  }

  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    let message = "Product deleted successfully";
    try {
      await removeProductFiles(product);
    } catch (error) {
      console.error("Product deleted, but upload cleanup failed:", error);
      message = "Product deleted, but one or more uploaded files could not be removed";
    }

    return res.status(200).json({
      success: true,
      message,
      data: product,
    });
  } catch (error) {
    console.error("Error deleting product:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete product",
    });
  }
};
