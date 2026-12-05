import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { validateAuthConfig } from "../config/auth.js";
import Admin from "../models/admin.js";

const seedAdmin = async () => {
  const email =
    typeof process.env.ADMIN_EMAIL === "string"
      ? process.env.ADMIN_EMAIL.trim().toLowerCase()
      : "";
  const password = process.env.ADMIN_PASSWORD || "";

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Set ADMIN_EMAIL to a valid email address.");
  }
  if (Buffer.byteLength(password, "utf8") > 72) {
    throw new Error("ADMIN_PASSWORD must not exceed 72 UTF-8 bytes.");
  }
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI must be configured to seed the admin.");
  }
  validateAuthConfig();

  await mongoose.connect(process.env.MONGO_URI);

  const existingAdmin = await Admin.exists({ email });
  if (existingAdmin) {
    console.log("Admin account already exists; no changes were made.");
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await Admin.create({ email, passwordHash });
  console.log(`Created admin account for ${email}.`);
};

try {
  await seedAdmin();
} catch (error) {
  console.error("Admin seed failed:", error.message);
  process.exitCode = 1;
} finally {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
