import Admin from "../models/Admin.js";
import AdminLoginHistory from "../models/AdminLoginHistory.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const getRequestDetails = (req) => {
  const forwardedFor = req.headers["x-forwarded-for"];
  const ipAddress =
    typeof forwardedFor === "string"
      ? forwardedFor.split(",")[0].trim()
      : req.ip || "Unknown";
  const location = {
    country:
      req.headers["x-vercel-ip-country"] ||
      req.headers["cf-ipcountry"] ||
      "Unknown",
    region:
      req.headers["x-vercel-ip-country-region"] ||
      req.headers["cf-region"] ||
      "Unknown",
    city:
      req.headers["x-vercel-ip-city"] || req.headers["cf-ipcity"] || "Unknown",
  };

  return {
    ipAddress: ipAddress || "Unknown",
    location,
    userAgent: req.get("user-agent") || "Unknown",
  };
};

// ADMIN LOGIN
export const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const admin = await Admin.findOne({
      email: email.trim().toLowerCase(),
    }).select("+passwordHash");

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isMatch = await bcrypt.compare(password, admin.passwordHash);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign(
      {
        id: admin._id.toString(),
        role: "admin",
        sessionVersion: admin.sessionVersion,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" },
    );

    res.cookie("adminToken", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 24 * 60 * 60 * 1000,
      path: "/",
    });

    const { ipAddress, location, userAgent } = getRequestDetails(req);
    await AdminLoginHistory.create({
      adminId: admin._id,
      email: admin.email,
      ipAddress,
      location,
      userAgent,
      status: "active",
    });

    return res.status(200).json({
      success: true,
      message: "Login successful",
    });
  } catch (error) {
    console.error("Admin Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// VERIFY ADMIN SESSION
export const verifyAdminLogin = async (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Admin authenticated successfully",
    admin: {
      id: req.admin._id,
      email: req.admin.email,
    },
  });
};

// ADMIN LOGOUT
export const adminLogout = async (req, res) => {
  try {
    const token = req.cookies?.adminToken;
    const decoded = token ? jwt.decode(token) : null;

    if (decoded?.id) {
      await AdminLoginHistory.findOneAndUpdate(
        { adminId: decoded.id, status: "active" },
        {
          status: "logged_out",
          logoutAt: new Date(),
        },
        { sort: { loginAt: -1 } },
      );
    }

    res.clearCookie("adminToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });

    return res.status(200).json({
      success: true,
      message: "Logout successful",
    });
  } catch (error) {
    console.error("Admin Logout Error:", error);

    return res.status(500).json({
      success: false,
      message: "Logout failed",
    });
  }
};

// INVALIDATE ALL ADMIN SESSIONS
export const invalidateAdminSessions = async (req, res) => {
  try {
    await Admin.findByIdAndUpdate(req.admin._id, {
      $inc: { sessionVersion: 1 },
    });

    await AdminLoginHistory.updateMany(
      { adminId: req.admin._id, status: "active" },
      {
        status: "invalidated",
        logoutAt: new Date(),
      },
    );

    return res.status(200).json({
      success: true,
      message: "All admin sessions have been invalidated",
    });
  } catch (error) {
    console.error("Session Invalidation Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to invalidate admin sessions",
    });
  }
};
