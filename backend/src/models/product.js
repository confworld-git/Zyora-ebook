import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    handle: { type: String, trim: true, index: true, required: true },
    title: { type: String, trim: true, required: true },
    descriptionHtml: String,
    author: { type: String, trim: true, required: true },
    productType: String,
    category: String,
    tags: [String],
    genres: [String],
    language: String,
    audience: [String],
    status: String,
    published: Boolean,
    seoTitle: String,
    seoDescription: String,
    variants: [
      {
        title: String,
        sku: String,
        price: Number,
        compareAtPrice: Number,
      },
    ],
    images: [
      {
        url: String,
        altText: String,
        position: Number,
      },
    ],
    price: Number,
    compareAtPrice: Number,
    coverImage: String,
    fileKey: String,
  },
  {
    collection: "products",
    strict: false,
    timestamps: true,
  },
);

const Product =
  mongoose.models.Product || mongoose.model("Product", productSchema);

export default Product;
