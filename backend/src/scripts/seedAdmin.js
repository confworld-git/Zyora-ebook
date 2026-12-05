import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import Admin from "../models/admin.js";

const isValidEmail = (email) =>
  typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const seedAdmin = async () => {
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

  if (!process.env.MONGO_URI) {
    throw new Error("Set MONGO_URI.");
  }

  await mongoose.connect(process.env.MONGO_URI);

  const existingAdmin = await Admin.findOne().select("+passwordHash");

  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(password, 12);

    await Admin.create({
      email,
      passwordHash,
      sessionVersion: 0,
    });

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

  const update = {
    $set: {
      email,
      passwordHash,
    },
  };

  if (emailChanged || passwordChanged) {
    update.$inc = { sessionVersion: 1 };
  }

  await Admin.findByIdAndUpdate(existingAdmin._id, update);

  console.log(
    "Updated the admin credentials and invalidated existing admin sessions.",
  );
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
