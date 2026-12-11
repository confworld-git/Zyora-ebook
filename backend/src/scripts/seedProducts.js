import { readFile } from "node:fs/promises";
import mongoose from "mongoose";
import Product from "../models/product.js";

const productsFileUrl = new URL("../zyora_ebook.products.json", import.meta.url);

export const seedProducts = async () => {
  const existingCount = await Product.countDocuments();

  if (existingCount > 0) {
    console.log(
      `Skipping product seed: ${existingCount} product(s) already exist.`,
    );
    return;
  }

  const productsJson = await readFile(productsFileUrl, "utf8");
  const products = mongoose.mongo.BSON.EJSON.parse(productsJson);

  if (!Array.isArray(products) || products.length === 0) {
    throw new Error("Product seed file must contain a non-empty array.");
  }

  await Product.insertMany(products);
  console.log(`Seeded ${products.length} products.`);
};
