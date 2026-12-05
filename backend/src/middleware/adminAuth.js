import jwt from "jsonwebtoken";
import Admin from "../models/admin.js";
import {
  ADMIN_SESSION_COOKIE,
  getAuthCookieOptions,
  getClientOrigin,
  getJwtSecret,
} from "../config/auth.js";

const unauthorized = (res) =>
  res.status(401).json({
    success: false,
    message: "Authentication required",
  });

export const requireTrustedOrigin = (req, res, next) => {
  if (req.get("origin") !== getClientOrigin()) {
    return res.status(403).json({
      success: false,
      message: "Request origin is not allowed",
    });
  }

  return next();
};

export const requireAdmin = async (req, res, next) => {
  const token = req.cookies?.[ADMIN_SESSION_COOKIE];
  if (!token) return unauthorized(res);

  let payload;
  try {
    payload = jwt.verify(token, getJwtSecret(), {
      algorithms: ["HS256"],
      issuer: "zyora-api",
      audience: "zyora-admin",
    });
  } catch {
    res.clearCookie(ADMIN_SESSION_COOKIE, getAuthCookieOptions());
    return unauthorized(res);
  }

  if (
    !payload ||
    typeof payload !== "object" ||
    typeof payload.sub !== "string"
  ) {
    res.clearCookie(ADMIN_SESSION_COOKIE, getAuthCookieOptions());
    return unauthorized(res);
  }

  try {
    const admin = await Admin.findById(payload.sub)
      .select("_id email sessionVersion")
      .lean();
    if (!admin) {
      res.clearCookie(ADMIN_SESSION_COOKIE, getAuthCookieOptions());
      return unauthorized(res);
    }
    if (payload.sv !== admin.sessionVersion) {
      res.clearCookie(ADMIN_SESSION_COOKIE, getAuthCookieOptions());
      return unauthorized(res);
    }

    req.admin = {
      id: admin._id.toString(),
      email: admin.email,
    };
    return next();
  } catch (error) {
    console.error("Error verifying admin session:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to verify admin session",
    });
  }
};
