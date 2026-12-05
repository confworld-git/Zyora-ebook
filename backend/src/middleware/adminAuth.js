import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";
import AdminLoginHistory from "../models/AdminLoginHistory.js";

const adminAuth = async (req, res, next) => {
  try {
    const token = req.cookies?.adminToken;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    if (decoded.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const admin = await Admin.findById(decoded.id)
      .select("email sessionVersion");

    if (
      !admin ||
      admin.sessionVersion !== decoded.sessionVersion
    ) {
      await AdminLoginHistory.updateMany(
        { adminId: decoded.id, status: "active" },
        {
          status: "invalidated",
          logoutAt: new Date(),
        }
      );

      return res.status(401).json({
        success: false,
        message: "Admin session expired",
      });
    }

    req.admin = admin;

    next();

  } catch (error) {
    if (error.name === "TokenExpiredError") {
      const expiredToken = req.cookies?.adminToken;
      const decoded = expiredToken
        ? jwt.decode(expiredToken)
        : null;

      if (decoded?.id) {
        await AdminLoginHistory.updateMany(
          { adminId: decoded.id, status: "active" },
          {
            status: "expired",
            logoutAt: new Date(),
          }
        );
      }
    }

    return res.status(401).json({
      success: false,
      message: "Invalid or expired admin session",
    });
  }
};

export default adminAuth;
export { adminAuth as requireAdmin };
