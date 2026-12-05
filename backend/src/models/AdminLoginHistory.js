import mongoose from "mongoose";

const adminLoginHistorySchema = new mongoose.Schema(
  {
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
    },

    email: {
      type: String,
      required: true,
    },

    ipAddress: {
      type: String,
      default: "Unknown",
    },

    location: {
      country: {
        type: String,
        default: "Unknown",
      },
      region: {
        type: String,
        default: "Unknown",
      },
      city: {
        type: String,
        default: "Unknown",
      },
    },

    userAgent: {
      type: String,
      default: "Unknown",
    },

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

const AdminLoginHistory = mongoose.model(
  "AdminLoginHistory",
  adminLoginHistorySchema
);

export default AdminLoginHistory;
