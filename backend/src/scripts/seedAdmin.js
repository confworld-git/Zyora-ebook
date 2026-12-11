import "dotenv/config";
import path from "node:path";
import { fileURLToPath } from "node:url";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import Admin from "../models/Admin.js";

const isValidEmail = (email) =>
  typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

// Assumes mongoose is already connected
export const seedAdmin = async () => {
  const email =
    typeof process.env.ADMIN_EMAIL === "string"
      ? process.env.ADMIN_EMAIL.trim().toLowerCase()
      : "";
  const password =
    typeof process.env.ADMIN_PASSWORD === "string"
      ? process.env.ADMIN_PASSWORD
      : "";

  if (!isValidEmail(email)) {
    throw new Error("Set ADMIN_EMAIL to a valid email address.");
  }
  if (!password) {
    throw new Error("Set ADMIN_PASSWORD.");
  }
  if (Buffer.byteLength(password, "utf8") > 72) {
    throw new Error("ADMIN_PASSWORD must not exceed 72 UTF-8 bytes.");
  }

  const existingAdmin = await Admin.findOne().select("+passwordHash");

  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(password, 12);
    await Admin.create({ email, passwordHash, sessionVersion: 0 });
    console.log("Created the admin account.");
    return;
  }

  const emailChanged = existingAdmin.email !== email;
  const passwordChanged = !(await bcrypt.compare(
    password,
    existingAdmin.passwordHash,
  ));

  if (!emailChanged && !passwordChanged) {
    console.log("Admin credentials are already up to date.");
    return;
  }

  const passwordHash = passwordChanged
    ? await bcrypt.hash(password, 12)
    : existingAdmin.passwordHash;

  await Admin.findByIdAndUpdate(existingAdmin._id, {
    $set: { email, passwordHash },
    $inc: { sessionVersion: 1 },
  });

  console.log(
    "Updated the admin credentials and invalidated existing admin sessions.",
  );
};

// CLI mode: only runs for `npm run seed:admin`, not when imported
const isDirectRun =
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  try {
    if (!process.env.MONGO_URI) throw new Error("Set MONGO_URI.");
    await mongoose.connect(process.env.MONGO_URI);
    await seedAdmin();
  } catch (error) {
    console.error("Admin seed failed:", error.message);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
}