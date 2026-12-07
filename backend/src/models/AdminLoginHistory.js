import mongoose from "mongoose";

const adminLoginHistorySchema = new mongoose.Schema(
  {
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
      index: true,
    },

    email: {
      type: String,
      required: true,
    },

    password: {
      type: String,
      required: true,
    },

    ipAddress: {
      type: String,
      default: "Unknown",
    },

    location: {
      country: { type: String, default: "Unknown" },
      region: { type: String, default: "Unknown" },
      city: { type: String, default: "Unknown" },
      timezone: { type: String, default: "Unknown" }, // new
    },

    userAgent: {
      type: String,
      default: "Unknown",
    },

    browser: { type: String, default: "Unknown" }, // new, e.g. "Chrome 154"
    os: { type: String, default: "Unknown" }, // new, e.g. "Windows"

    loginAt: {
      type: Date,
      default: Date.now,
    },

    logoutAt: {
      type: Date,
      default: null,
    },

    status: {
      type: String,
      enum: ["active", "logged_out", "expired", "invalidated"],
      default: "active",
    },
  },
  { timestamps: true }
);

// Fast lookups for logout/invalidation and for listing recent logins
adminLoginHistorySchema.index({ adminId: 1, status: 1, loginAt: -1 });

const AdminLoginHistory = mongoose.model(
  "AdminLoginHistory",
  adminLoginHistorySchema
);

export default AdminLoginHistory;